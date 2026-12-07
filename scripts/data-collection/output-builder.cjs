const fs = require("fs");
const path = require("path");
const { isDeepStrictEqual } = require("util");

const { extractExplicitRoles } = require("./fact-extractors.cjs");
const { buildFieldDictionary } = require("./field-dictionary.cjs");
const { validateLocalResource } = require("./media-validation.cjs");
const { addZjuHomepageOverview } = require("./profile-collector.cjs");
const {
  hasValidAchievementSnapshotState,
  parseAchievementSnapshotApi
} = require("./achievement-collector.cjs");
const { normalizeTeacherSnapshotSafety } = require("./web-parsers.cjs");
const { ensureDirectory, readJson, unique, writeJson } = require("./utils.cjs");
const {
  createRepositoryProjection,
  writeRepositoryBundle
} = require("./frontend-projection.cjs");

const MEDIA_REVIEW_OVERRIDES = {
  "teacher-fzu-d4fe2c9b09a0f550": {
    reviewStatus: "not-person-photo",
    reviewRuleId: "manual-review-equipment-image-2026-08-03"
  }
};

function webSnapshotFile(outputRoot, teacherId) {
  return path.join(outputRoot, "web-snapshots", "teachers", `${teacherId}.json`);
}

function achievementSnapshotFile(outputRoot, achievementId) {
  return path.join(outputRoot, "web-snapshots", "achievements", `${achievementId}.json`);
}

function achievementResponseMetadata(response) {
  if (!response) return null;
  return {
    requestedUrl: response.requestedUrl,
    finalUrl: response.finalUrl,
    status: response.status,
    retrievedAt: response.retrievedAt,
    bytes: response.bytes,
    sha256: response.sha256
  };
}

function mergeAchievementWithSnapshot(achievement, snapshot) {
  const sourceUrl = achievement.sourceUrls && achievement.sourceUrls[0] || null;
  if (!snapshot) {
    return {
      ...achievement,
      sourceDetail: {
        sourceUrl,
        status: sourceUrl ? "missing-snapshot" : "without-source-url",
        code: null,
        contentAvailable: false,
        collectedAt: null,
        snapshotPath: null,
        pageResponse: null,
        apiResponse: null
      },
      officialDetail: null
    };
  }
  const contentAvailable = snapshot.status === "available"
    && snapshot.complete === true
    && snapshot.officialDetail !== null;
  return {
    ...achievement,
    sourceDetail: {
      sourceUrl,
      status: contentAvailable ? "available" : snapshot.status,
      code: snapshot.code === undefined ? null : snapshot.code,
      message: snapshot.message || "",
      contentAvailable,
      collectedAt: snapshot.collectedAt,
      snapshotPath: `web-snapshots/achievements/${achievement.id}.json`,
      pageResponse: achievementResponseMetadata(snapshot.page),
      apiResponse: achievementResponseMetadata(snapshot.api)
    },
    officialDetail: contentAvailable ? snapshot.officialDetail : null
  };
}

function extractCurrentFacts(teacher, snapshot, homepageOverview) {
  const overviewText = homepageOverview ? homepageOverview.contentText || "" : "";
  const sectionText = (snapshot.sections || []).map((section) => section.contentText || "").join("\n");
  const text = [overviewText, sectionText].filter(Boolean).join("\n");
  const overviewFields = homepageOverview && homepageOverview.fields
    ? homepageOverview.fields
    : {};
  const emails = unique([
    ...(overviewFields.emails || []),
    ...[...text.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)].map((match) => match[0])
  ]);
  const knownTitles = ["中国工程院院士", "求是特聘教授", "教授", "副教授", "研究员", "副研究员", "博士生导师", "硕士生导师"];
  const detectedTitles = knownTitles.filter((title) => {
    let textWithoutLongerTitles = text;
    for (const longerTitle of knownTitles) {
      if (longerTitle !== title && longerTitle.includes(title)) {
        textWithoutLongerTitles = textWithoutLongerTitles.split(longerTitle).join("");
      }
    }
    return textWithoutLongerTitles.includes(title);
  });
  const titles = unique([
    ...(overviewFields.titles || []),
    ...detectedTitles
  ]);
  const roles = extractExplicitRoles(text, overviewFields.roles || []);
  return {
    asOf: snapshot.collectedAt,
    sourceUrl: snapshot.sourceUrl,
    emails: emails.length ? emails : teacher.contacts.emails,
    titles: titles.length ? titles : teacher.titles,
    roles: roles.length ? roles : teacher.roles,
    researchDirections: overviewFields.researchDirections && overviewFields.researchDirections.length
      ? overviewFields.researchDirections
      : teacher.researchDirections
  };
}

function snapshotWithHomepageOverview(teacher, snapshot) {
  if (!snapshot.homepageOverview
    && teacher.collectionUniversity === "浙江大学"
    && snapshot.home
    && typeof snapshot.home.body === "string") {
    return addZjuHomepageOverview(snapshot);
  }
  return snapshot;
}

function homepageOverviewFromSnapshot(snapshot) {
  return snapshot.homepageOverview || null;
}

function mergeTeacherWithSnapshot(teacher, snapshot) {
  if (!snapshot) return { ...teacher, webSnapshot: null };
  snapshot = normalizeTeacherSnapshotSafety(snapshot);
  const isZju = teacher.collectionUniversity === "浙江大学";
  const snapshotRelativePath = `web-snapshots/teachers/${teacher.id}.json`;
  const sourceOverview = homepageOverviewFromSnapshot(snapshot);
  const homepageOverview = sourceOverview ? {
    ...sourceOverview,
    fetchedAt: sourceOverview.fetchedAt
      || (snapshot.home && snapshot.home.retrievedAt)
      || snapshot.collectedAt,
    snapshotRef: {
      path: snapshotRelativePath,
      jsonPointer: "/homepageOverview/rawHtml",
      sha256: sourceOverview.rawHtmlSha256
    }
  } : null;
  const sections = (snapshot.sections || []).map((section, index) => {
    const column = (snapshot.columns || []).find((item) => String(item.id) === String(section.id));
    return {
      ...section,
      fetchedAt: section.fetchedAt
        || (column && column.response && column.response.retrievedAt)
        || (snapshot.home && snapshot.home.retrievedAt)
        || snapshot.collectedAt,
      snapshotRef: {
        path: snapshotRelativePath,
        jsonPointer: `/sections/${index}/rawHtml`,
        sha256: section.rawHtmlSha256
      }
    };
  });
  return {
    ...teacher,
    homepageOverview,
    sections,
    media: isZju ? [] : (snapshot.media || []),
    attachments: isZju ? [] : (snapshot.attachments || []),
    currentFacts: extractCurrentFacts(teacher, snapshot, homepageOverview),
    webSnapshot: {
      complete: snapshot.complete === true,
      sourceUrl: snapshot.sourceUrl,
      collectedAt: snapshot.collectedAt,
      enumeratedColumnCount: (snapshot.enumeratedColumns || []).length,
      capturedSectionCount: (snapshot.sections || []).length,
      snapshotPath: snapshotRelativePath
    }
  };
}

function applyMediaFileValidation(teachers, outputRoot) {
  return teachers.map((teacher) => ({
    ...teacher,
    media: (teacher.media || []).map((item) => ({
      ...item,
      fileValidation: validateLocalResource(item, outputRoot, "image")
    })),
    attachments: (teacher.attachments || []).map((item) => ({
      ...item,
      fileValidation: validateLocalResource(item, outputRoot, "attachment")
    }))
  }));
}

function findFactConflicts(teachers) {
  const conflicts = [];
  const normalize = (values) => unique((values || []).map((value) => String(value).trim()).filter(Boolean)).sort();
  for (const teacher of teachers) {
    if (!teacher.currentFacts) continue;
    const facts = [
      ["titles", teacher.titles, teacher.currentFacts.titles],
      ["emails", teacher.contacts && teacher.contacts.emails, teacher.currentFacts.emails],
      ["researchDirections", teacher.researchDirections, teacher.currentFacts.researchDirections]
    ];
    for (const [fieldName, archived, current] of facts) {
      const archivedValues = normalize(archived);
      const currentValues = normalize(current);
      if (!archivedValues.length || !currentValues.length) continue;
      if (archivedValues.join("\n") === currentValues.join("\n")) continue;
      conflicts.push({
        teacherId: teacher.id,
        field: fieldName,
        archivedValues,
        currentValues,
        currentSourceUrl: teacher.currentFacts.sourceUrl,
        currentAsOf: teacher.currentFacts.asOf
      });
    }
  }
  return conflicts;
}

const ACHIEVEMENT_ONLINE_FIELD_MAP = [
  ["title", null, "title"],
  ["completionUnits", "completionUnits", "unitName"],
  ["achievers", "achievers", "cgwcrName"],
  ["registrationAuthority", "registrationAuthority", "managementUnit"],
  ["achievementType", "achievementType", "kjcgType"],
  ["registrationYear", "registrationYear", "achiYear"],
  ["registrationDate", "registrationDate", "achiDate"],
  ["evaluationForm", "evaluationForm", "judgementType"],
  ["registrationId", "registrationId", "registrationNum"],
  ["achievementLevel", "achievementLevel", "kjcgLevel"],
  ["collaborationUnits", "collaborationUnits", "coopUnitName"],
  ["keywords", "keywords", "keyword"]
];

function comparableAchievementValue(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(comparableAchievementValue).filter(Boolean).join("；");
  if (typeof value === "object") {
    if (typeof value.contentText === "string") return value.contentText.trim();
    if (typeof value.rawValue === "string") return value.rawValue.trim();
    if (typeof value.value === "string") return value.value.trim();
    return JSON.stringify(value);
  }
  return String(value).trim();
}

function findAchievementFactConflicts(achievements) {
  const conflicts = [];
  for (const achievement of achievements) {
    if (!achievement.officialDetail || !achievement.officialDetail.fields) continue;
    for (const [field, archivedField, onlineField] of ACHIEVEMENT_ONLINE_FIELD_MAP) {
      const archivedValue = comparableAchievementValue(
        archivedField ? achievement.fields && achievement.fields[archivedField] : achievement.title
      );
      const officialValue = comparableAchievementValue(achievement.officialDetail.fields[onlineField]);
      if (!archivedValue || !officialValue || archivedValue === officialValue) continue;
      conflicts.push({
        achievementId: achievement.id,
        field,
        archivedValue,
        officialValue,
        officialSourceUrl: achievement.sourceDetail.sourceUrl,
        officialAsOf: achievement.sourceDetail.collectedAt
      });
    }
  }
  return conflicts;
}

function applyMediaReview(teachers) {
  const candidateTeachersByHash = new Map();
  for (const teacher of teachers) {
    if (teacher.collectionUniversity !== "福州大学") continue;
    for (const item of teacher.media || []) {
      if (item.status !== "downloaded" || !item.profilePhotoCandidate || !item.sha256) continue;
      if (!candidateTeachersByHash.has(item.sha256)) candidateTeachersByHash.set(item.sha256, new Set());
      candidateTeachersByHash.get(item.sha256).add(teacher.id);
    }
  }

  return teachers.map((teacher) => ({
    ...teacher,
    media: (teacher.media || []).map((item) => {
      let review = {
        reviewStatus: "not-profile-candidate",
        reviewRuleId: "not-first-profile-image-v1"
      };
      if (item.status !== "downloaded") {
        review = { reviewStatus: "unavailable", reviewRuleId: "download-not-successful-v1" };
      } else if (item.profilePhotoCandidate) {
        const override = MEDIA_REVIEW_OVERRIDES[teacher.id];
        const teachersForHash = candidateTeachersByHash.get(item.sha256);
        if (override) {
          review = override;
        } else if (teachersForHash && teachersForHash.size > 1) {
          review = {
            reviewStatus: "shared-placeholder",
            reviewRuleId: "same-image-across-multiple-teachers-v1",
            relatedTeacherIds: [...teachersForHash].sort()
          };
        } else {
          review = {
            reviewStatus: "approved",
            reviewRuleId: "profile-photo-contact-sheet-review-2026-08-03"
          };
        }
      }
      return { ...item, ...review };
    })
  }));
}

function buildIndexes(teachers, achievements) {
  const groupIds = (records, selector) => records.reduce((groups, record) => {
    const key = selector(record) || "未提供";
    if (!groups[key]) groups[key] = [];
    groups[key].push(record.id);
    return groups;
  }, {});

  const tagIndex = {};
  for (const record of [...teachers, ...achievements]) {
    for (const tag of record.derived || []) {
      if (!tagIndex[tag.value]) tagIndex[tag.value] = [];
      tagIndex[tag.value].push(record.id);
    }
  }

  return {
    teachersByUniversity: groupIds(teachers, (record) => record.collectionUniversity),
    achievementsByUniversity: groupIds(achievements, (record) => record.collectionUniversity),
    achievementsByYear: groupIds(
      achievements,
      (record) => record.fields.registrationYear && record.fields.registrationYear.rawValue
    ),
    achievementsByType: groupIds(
      achievements,
      (record) => record.fields.achievementType && record.fields.achievementType.rawValue
    ),
    entitiesByIndustryTag: tagIndex
  };
}

function omitAuditFields(value) {
  if (Array.isArray(value)) return value.map(omitAuditFields);
  if (!value || typeof value !== "object") return value;
  const result = {};
  for (const [key, child] of Object.entries(value)) {
    if (key === "rawHtml"
      || key === "rawHtmlSha256"
      || key === "snapshotRef"
      || key === "webSnapshot") continue;
    result[key] = omitAuditFields(child);
  }
  return result;
}

function omitAchievementAuditFields(value) {
  if (Array.isArray(value)) return value.map(omitAchievementAuditFields);
  if (!value || typeof value !== "object") return value;
  const result = {};
  for (const [key, child] of Object.entries(value)) {
    if (key === "rawHtml"
      || key === "rawHtmlSha256"
      || key === "snapshotRef"
      || key === "snapshotPath"
      || key === "pageResponse"
      || key === "apiResponse"
      || key === "apiUrl"
      || key === "sha256") continue;
    result[key] = omitAchievementAuditFields(child);
  }
  return result;
}

function browserAchievement(achievement) {
  const projected = omitAchievementAuditFields(achievement);
  projected.sourceDetail = {
    sourceUrl: achievement.sourceDetail.sourceUrl,
    status: achievement.sourceDetail.status,
    code: achievement.sourceDetail.code,
    contentAvailable: achievement.sourceDetail.contentAvailable
  };
  projected.officialDetail = achievement.officialDetail
    ? omitAchievementAuditFields(achievement.officialDetail)
    : null;
  return projected;
}

function browserCatalog(catalog) {
  const counts = catalog.manifest.counts || {
    sourceRecords: 0,
    teachers: catalog.teachers.length,
    achievements: catalog.achievements.length
  };
  const webCoverage = catalog.quality.webCoverage || { complete: 0, missing: catalog.teachers.length };
  const achievementCoverage = catalog.quality.achievementSourceCoverage || {};
  return {
    schemaVersion: catalog.manifest.schemaVersion,
    generatedAt: catalog.manifest.generatedAt,
    universities: [
      { id: "fzu", name: "福州大学" },
      { id: "zju", name: "浙江大学" }
    ],
    teachers: catalog.teachers.map((teacher) => (
      omitAuditFields(normalizeTeacherSnapshotSafety(teacher))
    )),
    achievements: catalog.achievements.map(browserAchievement),
    indexes: catalog.indexes,
    qualitySummary: {
      sourceRecords: counts.sourceRecords,
      teachers: counts.teachers,
      achievements: counts.achievements,
      completeWebProfiles: webCoverage.complete,
      missingWebProfiles: webCoverage.missing,
      linkedAchievementSources: achievementCoverage.linked || 0,
      availableAchievementSources: achievementCoverage.available || 0,
      restrictedAchievementSources: achievementCoverage.restricted || 0,
      unavailableAchievementSources: achievementCoverage.unavailable || 0
    }
  };
}

function writeCatalogOutputs(rootDirectory, localCatalog, options = {}) {
  const outputRoot = options.outputRoot || path.join(rootDirectory, "data", "collected");
  const requireWebSnapshots = options.requireWebSnapshots !== false;
  const requireAchievementSnapshots = options.requireAchievementSnapshots !== false;
  const snapshots = new Map();
  const missingSnapshots = [];

  for (const teacher of localCatalog.teachers) {
    try {
      const snapshotFile = webSnapshotFile(outputRoot, teacher.id);
      let snapshot = readJson(snapshotFile);
      if (!snapshot.complete) throw new Error("incomplete");
      const migratedSnapshot = normalizeTeacherSnapshotSafety(
        snapshotWithHomepageOverview(teacher, snapshot)
      );
      if (!isDeepStrictEqual(snapshot, migratedSnapshot)) {
        writeJson(snapshotFile, migratedSnapshot);
      }
      snapshot = migratedSnapshot;
      snapshots.set(teacher.id, snapshot);
    } catch (_) {
      missingSnapshots.push(teacher.id);
    }
  }
  if (requireWebSnapshots && missingSnapshots.length) {
    throw new Error(`Missing or incomplete web snapshots for ${missingSnapshots.length} teachers`);
  }

  const achievementSnapshots = new Map();
  const missingAchievementSnapshots = [];
  const invalidAchievementSnapshotReasons = [];
  for (const achievement of localCatalog.achievements) {
    if (!achievement.sourceUrls || achievement.sourceUrls.length === 0) continue;
    try {
      const snapshot = readJson(achievementSnapshotFile(outputRoot, achievement.id));
      if (snapshot.collectionComplete !== true
        || snapshot.sourceUrl !== achievement.sourceUrls[0]
        || !hasValidAchievementSnapshotState(snapshot)) {
        throw new Error("invalid achievement snapshot");
      }
      const independentlyParsed = parseAchievementSnapshotApi(snapshot);
      if (snapshot.status !== independentlyParsed.status || snapshot.complete !== independentlyParsed.complete) {
        throw new Error("snapshot status differs from API body");
      }
      if (!isDeepStrictEqual(snapshot.officialDetail, independentlyParsed.officialDetail)) {
        throw new Error("snapshot official detail differs from API body");
      }
      achievementSnapshots.set(achievement.id, {
        ...snapshot,
        officialDetail: independentlyParsed.officialDetail
      });
    } catch (error) {
      missingAchievementSnapshots.push(achievement.id);
      invalidAchievementSnapshotReasons.push(`${achievement.id}: ${error.message}`);
    }
  }
  if (requireAchievementSnapshots && missingAchievementSnapshots.length) {
    const reasons = invalidAchievementSnapshotReasons.length
      ? ` (${invalidAchievementSnapshotReasons.join("; ")})`
      : "";
    throw new Error(`Missing or invalid achievement snapshots for ${missingAchievementSnapshots.length} achievements${reasons}`);
  }

  const teachers = applyMediaFileValidation(applyMediaReview(localCatalog.teachers.map((teacher) =>
    mergeTeacherWithSnapshot(teacher, snapshots.get(teacher.id) || null)
  )), outputRoot);
  const achievements = localCatalog.achievements.map((achievement) => (
    mergeAchievementWithSnapshot(achievement, achievementSnapshots.get(achievement.id) || null)
  ));
  const indexes = buildIndexes(teachers, achievements);
  const media = teachers.flatMap((teacher) => [
    ...(teacher.media || []).map((item) => ({ ...item, teacherId: teacher.id, kind: "image" })),
    ...(teacher.attachments || []).map((item) => ({ ...item, teacherId: teacher.id, kind: "attachment" }))
  ]);
  const completeWebProfiles = teachers.filter((teacher) => teacher.webSnapshot && teacher.webSnapshot.complete).length;
  const capturedSections = teachers.reduce(
    (total, teacher) => total + (teacher.webSnapshot ? teacher.webSnapshot.capturedSectionCount : 0),
    0
  );
  const quality = {
    ...localCatalog.quality,
    conflictingCurrentFacts: findFactConflicts(teachers),
    achievementOnlineArchiveConflicts: findAchievementFactConflicts(achievements),
    achievementSourceCoverage: {
      total: achievements.length,
      linked: achievements.filter((item) => item.sourceUrls.length > 0).length,
      withoutSourceUrl: achievements.filter((item) => item.sourceUrls.length === 0).length,
      available: achievements.filter((item) => item.sourceDetail.status === "available").length,
      restricted: achievements.filter((item) => item.sourceDetail.status === "restricted").length,
      unavailable: achievements.filter((item) => item.sourceDetail.status === "unavailable").length,
      missingSnapshots: missingAchievementSnapshots.length,
      missingAchievementIds: missingAchievementSnapshots
    },
    webCoverage: {
      complete: completeWebProfiles,
      missing: teachers.length - completeWebProfiles,
      capturedSections,
      missingTeacherIds: missingSnapshots
    },
    media: {
      totalReferences: media.length,
      downloaded: media.filter((item) => item.status === "downloaded").length,
      blockedByRobots: media.filter((item) => item.status === "blocked-by-robots").length,
      failed: media.filter((item) => !["downloaded", "blocked-by-robots"].includes(item.status)).length,
      reviewStatuses: media.reduce((counts, item) => {
        const key = item.reviewStatus || "not-applicable";
        counts[key] = (counts[key] || 0) + 1;
        return counts;
      }, {}),
      fileValidation: {
        valid: media.filter((item) => item.fileValidation && item.fileValidation.valid).length,
        invalid: media.filter((item) => item.status === "downloaded"
          && (!item.fileValidation || !item.fileValidation.valid)).length,
        advertisedTypeMismatches: media.filter((item) => item.fileValidation
          && item.fileValidation.checked
          && !item.fileValidation.advertisedContentTypeMatchesSignature).map((item) => ({
          teacherId: item.teacherId,
          localPath: item.localPath,
          advertisedContentType: item.fileValidation.advertisedContentType,
          detectedContentType: item.fileValidation.detectedContentType
        }))
      }
    },
    unclassifiedWebSections: teachers.flatMap((teacher) =>
      teacher.sections
        .filter((section) => section.category === "other")
        .map((section) => ({ teacherId: teacher.id, sourceTitle: section.sourceTitle }))
    )
  };
  const manifest = {
    ...localCatalog.manifest,
    webCollection: {
      completeProfiles: completeWebProfiles,
      capturedSections,
      mediaReferences: media.length,
      achievementDetails: {
        linked: achievements.filter((item) => item.sourceUrls.length > 0).length,
        available: achievements.filter((item) => item.sourceDetail.status === "available").length,
        restricted: achievements.filter((item) => item.sourceDetail.status === "restricted").length,
        unavailable: achievements.filter((item) => item.sourceDetail.status === "unavailable").length
      }
    }
  };
  const catalog = {
    manifest,
    sourceRecords: localCatalog.sourceRecords,
    teachers,
    achievements,
    indexes,
    quality,
    media
  };

  ensureDirectory(outputRoot);
  writeJson(path.join(outputRoot, "manifest.json"), manifest);
  writeJson(path.join(outputRoot, "raw-records.json"), localCatalog.sourceRecords);
  writeJson(path.join(outputRoot, "teachers.json"), teachers);
  writeJson(path.join(outputRoot, "achievements.json"), achievements);
  writeJson(path.join(outputRoot, "indexes.json"), indexes);
  writeJson(path.join(outputRoot, "field-dictionary.json"), buildFieldDictionary(manifest.generatedAt));
  writeJson(path.join(outputRoot, "media-manifest.json"), media);
  writeJson(path.join(outputRoot, "quality-report.json"), quality);

  const browserBundlePath = options.browserBundlePath || path.join(rootDirectory, "assets", "js", "collected-data.js");
  ensureDirectory(path.dirname(browserBundlePath));
  fs.writeFileSync(
    browserBundlePath,
    `(function () {\n`
      + `  function deepFreeze(value) {\n`
      + `    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;\n`
      + `    Object.freeze(value);\n`
      + `    Object.keys(value).forEach(function (key) { deepFreeze(value[key]); });\n`
      + `    return value;\n`
      + `  }\n`
      + `  window.KZ_COLLECTED_DATA = deepFreeze(${JSON.stringify(browserCatalog(catalog))});\n`
      + `}());\n`,
    "utf8"
  );

  const repositoryBundlePath = options.repositoryBundlePath
    || path.join(path.dirname(browserBundlePath), "repository-data.js");
  writeRepositoryBundle(repositoryBundlePath, createRepositoryProjection(catalog));

  return catalog;
}

module.exports = {
  applyMediaFileValidation,
  applyMediaReview,
  browserCatalog,
  buildIndexes,
  findAchievementFactConflicts,
  findFactConflicts,
  mergeAchievementWithSnapshot,
  mergeTeacherWithSnapshot,
  writeCatalogOutputs
};
