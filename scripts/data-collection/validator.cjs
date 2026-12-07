const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { isDeepStrictEqual } = require("util");

const { validateLocalResource } = require("./media-validation.cjs");
const {
  hasValidAchievementSnapshotState,
  parseAchievementSnapshotApi
} = require("./achievement-collector.cjs");
const { readJson, sha256, writeJson } = require("./utils.cjs");
const { isCompleteZjuSnapshot } = require("./profile-collector.cjs");
const { hasUnsafeUrlAttributes, isSafeUrl } = require("./web-parsers.cjs");

function addError(report, message) {
  report.errors.push(message);
}

function validateResponseSnapshot(report, snapshot, label) {
  if (!snapshot || typeof snapshot.body !== "string") {
    addError(report, `${label} is missing a response body`);
    return false;
  }
  const body = Buffer.from(snapshot.body, "utf8");
  if (snapshot.sha256 !== sha256(body)) addError(report, `${label} hash mismatch`);
  if (snapshot.bytes !== body.length) addError(report, `${label} byte count mismatch`);
  const sensitiveHeaders = Object.keys(snapshot.headers || {}).filter((key) => (
    ["authorization", "proxy-authorization", "cookie", "set-cookie"].includes(key.toLowerCase())
  ));
  if (sensitiveHeaders.length) addError(report, `${label} contains sensitive headers`);
  return true;
}

function unsafeOfficialDetail(value) {
  if (Array.isArray(value)) return value.some(unsafeOfficialDetail);
  if (!value || typeof value !== "object") return false;
  for (const [key, child] of Object.entries(value)) {
    if (key === "safeHtml" && typeof child === "string"
      && /<script|\son[a-z]+\s*=|(?:javascript|data):/i.test(child)) return true;
    if (key === "links" && Array.isArray(child) && child.some((link) => {
      try {
        return !["http:", "https:", "mailto:", "tel:"].includes(new URL(link).protocol);
      } catch (_) {
        return true;
      }
    })) return true;
    if (unsafeOfficialDetail(child)) return true;
  }
  return false;
}

function validateTeacherRichText(report, teacher, projectionName) {
  const entries = [
    ["homepage overview", teacher.homepageOverview],
    ...(teacher.sections || []).map((section) => ["section", section])
  ];
  for (const [fieldName, value] of entries) {
    if (!value || typeof value !== "object") continue;
    const unsafeLinks = !Array.isArray(value.links)
      || value.links.some((link) => !isSafeUrl(link, value.sourceUrl));
    if (unsafeLinks) {
      addError(report, `${projectionName} teacher ${teacher.id} contains unsafe ${fieldName} links`);
    }
    if (typeof value.safeHtml !== "string"
      || hasUnsafeUrlAttributes(value.safeHtml, value.sourceUrl)) {
      addError(
        report,
        `${projectionName} teacher ${teacher.id} contains unsafe ${fieldName} safeHtml URL attributes`
      );
    }
  }
}

function validateCatalogFiles(rootDirectory, options = {}) {
  const outputRoot = options.outputRoot || path.join(rootDirectory, "data", "collected");
  const browserBundlePath = options.browserBundlePath || path.join(rootDirectory, "assets", "js", "collected-data.js");
  const requireWebSnapshots = options.requireWebSnapshots !== false;
  const requireAchievementSnapshots = options.requireAchievementSnapshots !== false;
  const report = {
    validatedAt: new Date().toISOString(),
    valid: false,
    checks: {
      sourceHashRoundTrips: 0,
      uniqueEntityIds: 0,
      completeWebProfiles: 0,
      capturedWebSections: 0,
      browserTeachers: 0,
      browserAchievements: 0,
      validatedMediaFiles: 0,
      linkedAchievements: 0,
      achievementsWithoutSourceUrl: 0,
      validatedAchievementSnapshots: 0,
      availableAchievementSnapshots: 0,
      restrictedAchievementSnapshots: 0,
      unavailableAchievementSnapshots: 0,
      browserLinkedAchievements: 0
    },
    errors: [],
    warnings: []
  };

  let manifest;
  let sourceRecords;
  let teachers;
  let achievements;
  let media;
  try {
    manifest = readJson(path.join(outputRoot, "manifest.json"));
    sourceRecords = readJson(path.join(outputRoot, "raw-records.json"));
    teachers = readJson(path.join(outputRoot, "teachers.json"));
    achievements = readJson(path.join(outputRoot, "achievements.json"));
    readJson(path.join(outputRoot, "indexes.json"));
    readJson(path.join(outputRoot, "quality-report.json"));
    media = readJson(path.join(outputRoot, "media-manifest.json"));
    readJson(path.join(outputRoot, "field-dictionary.json"));
  } catch (error) {
    addError(report, `Generated JSON cannot be parsed: ${error.message}`);
    throwValidation(report, outputRoot);
  }

  if (sourceRecords.length !== 321) addError(report, `Expected 321 source records, found ${sourceRecords.length}`);
  if (teachers.length !== 102) addError(report, `Expected 102 teachers, found ${teachers.length}`);
  if (achievements.length !== 219) addError(report, `Expected 219 achievements, found ${achievements.length}`);

  for (const record of sourceRecords) {
    const restored = Buffer.from(record.rawMarkdown, "utf8");
    const sourcePath = path.join(rootDirectory, ...record.sourcePath.split("/"));
    if (!fs.existsSync(sourcePath)) {
      addError(report, `Missing source file ${record.sourcePath}`);
      continue;
    }
    const original = fs.readFileSync(sourcePath);
    const restoredHash = sha256(restored);
    const originalHash = sha256(original);
    if (restoredHash !== record.sha256 || originalHash !== record.sha256 || !restored.equals(original)) {
      addError(report, `Source SHA-256 round-trip mismatch for ${record.sourcePath}`);
      continue;
    }
    if (record.sourceBytes !== original.length) {
      addError(report, `Source byte count mismatch for ${record.sourcePath}`);
      continue;
    }
    report.checks.sourceHashRoundTrips += 1;
  }

  const entities = [...teachers, ...achievements];
  const uniqueIds = new Set(entities.map((record) => record.id));
  report.checks.uniqueEntityIds = uniqueIds.size;
  if (uniqueIds.size !== entities.length) addError(report, "Generated entity IDs are not unique");
  const sourceIds = new Set(sourceRecords.map((record) => record.id));
  for (const entity of entities) {
    if (!sourceIds.has(entity.sourceRecordId)) addError(report, `Entity ${entity.id} has no source record`);
  }

  if (teachers.filter((teacher) => teacher.name === "王勇").length !== 2) {
    addError(report, "The two Zhejiang University teachers named 王勇 were not preserved separately");
  }
  if (achievements.filter((record) =>
    record.fields.registrationId && record.fields.registrationId.rawValue === "福建科成登字20010175"
  ).length !== 2) {
    addError(report, "The duplicate natural registration ID records were not preserved separately");
  }

  const linkedAchievements = achievements.filter((record) => (
    Array.isArray(record.sourceUrls) && record.sourceUrls.length === 1
  ));
  const achievementsWithoutSourceUrl = achievements.filter((record) => (
    Array.isArray(record.sourceUrls) && record.sourceUrls.length === 0
  ));
  report.checks.linkedAchievements = linkedAchievements.length;
  report.checks.achievementsWithoutSourceUrl = achievementsWithoutSourceUrl.length;
  if (linkedAchievements.length !== 44) {
    addError(report, `Expected 44 linked achievements, found ${linkedAchievements.length}`);
  }
  if (achievementsWithoutSourceUrl.length !== 175) {
    addError(report, `Expected 175 achievements without source URLs, found ${achievementsWithoutSourceUrl.length}`);
  }
  for (const achievement of achievements) {
    if (!Array.isArray(achievement.sourceUrls) || achievement.sourceUrls.length > 1) {
      addError(report, `Achievement ${achievement.id} has an invalid sourceUrls array`);
    }
    if (achievement.sourceUrls && achievement.sourceUrls.length === 0
      && (!achievement.sourceDetail || achievement.sourceDetail.status !== "without-source-url")) {
      addError(report, `Achievement ${achievement.id} does not explicitly record its missing source URL`);
    }
  }

  if (requireAchievementSnapshots) {
    const achievementSnapshotDirectory = path.join(outputRoot, "web-snapshots", "achievements");
    let snapshotFiles = [];
    try {
      snapshotFiles = fs.readdirSync(achievementSnapshotDirectory).filter((name) => name.endsWith(".json"));
    } catch (_) {
      // Each missing linked snapshot is reported below.
    }
    if (snapshotFiles.length !== 44) {
      addError(report, `Expected exactly 44 achievement snapshot files, found ${snapshotFiles.length}`);
    }

    for (const achievement of linkedAchievements) {
      let snapshot;
      try {
        snapshot = readJson(path.join(
          achievementSnapshotDirectory,
          `${achievement.id}.json`
        ));
      } catch (error) {
        addError(report, `Achievement ${achievement.id} snapshot cannot be parsed: ${error.message}`);
        continue;
      }
      if (snapshot.achievementId !== achievement.id || snapshot.sourceUrl !== achievement.sourceUrls[0]) {
        addError(report, `Achievement snapshot identity mismatch for ${achievement.id}`);
      }
      if (snapshot.collectionComplete !== true) {
        addError(report, `Achievement snapshot collection is incomplete for ${achievement.id}`);
      }
      validateResponseSnapshot(report, snapshot.page, `Achievement page snapshot ${achievement.id}`);
      validateResponseSnapshot(report, snapshot.api, `Achievement API snapshot ${achievement.id}`);
      if (!snapshot.page || snapshot.page.status < 200 || snapshot.page.status >= 300) {
        addError(report, `Achievement page snapshot is not successful for ${achievement.id}`);
      }

      let independentlyParsed = null;
      try {
        independentlyParsed = parseAchievementSnapshotApi(snapshot);
      } catch (error) {
        addError(report, `Achievement API snapshot cannot be parsed for ${achievement.id}: ${error.message}`);
      }
      if (independentlyParsed
        && (independentlyParsed.status !== snapshot.status
          || independentlyParsed.complete !== snapshot.complete)) {
        addError(report, `Achievement access status mismatch for ${achievement.id}`);
      }
      if (independentlyParsed
        && !isDeepStrictEqual(independentlyParsed.officialDetail, snapshot.officialDetail)) {
        addError(report, `Achievement official detail differs from API body for ${achievement.id}`);
      }
      const isAvailable = snapshot.status === "available";
      if (!hasValidAchievementSnapshotState(snapshot)) {
        addError(report, `Achievement snapshot state invariant failed for ${achievement.id}`);
      }
      if (!achievement.sourceDetail
        || achievement.sourceDetail.status !== snapshot.status
        || achievement.sourceDetail.contentAvailable !== isAvailable
        || (isAvailable ? !achievement.officialDetail : achievement.officialDetail !== null)) {
        addError(report, `Achievement canonical projection disagrees with snapshot for ${achievement.id}`);
      }
      if (independentlyParsed
        && !isDeepStrictEqual(independentlyParsed.officialDetail, achievement.officialDetail)) {
        addError(report, `Achievement canonical official detail differs from API body for ${achievement.id}`);
      }
      report.checks.validatedAchievementSnapshots += 1;
      const countKey = `${snapshot.status}AchievementSnapshots`;
      if (Object.prototype.hasOwnProperty.call(report.checks, countKey)) report.checks[countKey] += 1;
    }
  }

  for (const teacher of teachers) {
    validateTeacherRichText(report, teacher, "Canonical");
    if (teacher.collectionUniversity === "浙江大学" && (teacher.media || []).length) {
      addError(report, `ZJU teacher ${teacher.id} exposes media contrary to collection policy`);
    }
    if (!teacher.webSnapshot || !teacher.webSnapshot.complete) {
      if (requireWebSnapshots) addError(report, `Teacher ${teacher.id} has no complete web snapshot`);
      continue;
    }
    report.checks.completeWebProfiles += 1;
    report.checks.capturedWebSections += teacher.sections.length;
    const snapshot = readJson(path.join(outputRoot, teacher.webSnapshot.snapshotPath));
    if (teacher.collectionUniversity === "浙江大学" && !isCompleteZjuSnapshot(snapshot)) {
      addError(report, `Teacher ${teacher.id} did not capture every homepage column or static section`);
    }
    if (snapshot.home.sha256 !== sha256(Buffer.from(snapshot.home.body, "utf8"))) {
      addError(report, `Homepage snapshot hash mismatch for ${teacher.id}`);
    }
    for (const column of snapshot.columns || []) {
      if (column.response.sha256 !== sha256(Buffer.from(column.response.body, "utf8"))) {
        addError(report, `Column snapshot hash mismatch for ${teacher.id}/${column.id}`);
      }
    }
  }

  const teacherIds = new Set(teachers.map((teacher) => teacher.id));
  for (const item of media) {
    if (!teacherIds.has(item.teacherId)) {
      addError(report, `Media ${item.localPath || item.url} has no teacher association`);
    }
    if (item.status !== "downloaded") continue;
    const validation = validateLocalResource(item, outputRoot, item.kind);
    if (!validation.valid) {
      addError(report, `Media file validation failed for ${item.localPath}`);
      continue;
    }
    report.checks.validatedMediaFiles += 1;
  }

  try {
    const source = fs.readFileSync(browserBundlePath, "utf8");
    if (/rawHtml/.test(source)) addError(report, "Browser bundle contains raw remote HTML audit fields");
    const sandbox = { window: {} };
    vm.runInNewContext(source, sandbox, { filename: browserBundlePath, timeout: 5000 });
    const browserData = sandbox.window.KZ_COLLECTED_DATA;
    report.checks.browserTeachers = browserData.teachers.length;
    report.checks.browserAchievements = browserData.achievements.length;
    report.checks.browserLinkedAchievements = browserData.achievements.filter((item) => (
      item.sourceDetail && item.sourceDetail.sourceUrl
    )).length;
    if (browserData.teachers.length !== 102 || browserData.achievements.length !== 219) {
      addError(report, "Browser bundle entity counts do not match canonical JSON");
    }
    for (const teacher of browserData.teachers) {
      validateTeacherRichText(report, teacher, "Browser");
    }
    if (report.checks.browserLinkedAchievements !== 44) {
      addError(report, "Browser bundle linked achievement count does not equal 44");
    }
    const achievementBrowserJson = JSON.stringify(browserData.achievements);
    if (/"(?:sha256|snapshotPath|snapshotRef|pageResponse|apiResponse|apiUrl|rawHtml|rawHtmlSha256)"\s*:/.test(achievementBrowserJson)) {
      addError(report, "Browser achievements contain raw response or audit fields");
    }
    for (const item of browserData.achievements) {
      if (!item.sourceDetail) {
        addError(report, `Browser achievement ${item.id} has no source access status`);
        continue;
      }
      const available = item.sourceDetail.status === "available";
      if (item.sourceDetail.contentAvailable !== available
        || (available ? !item.officialDetail : item.officialDetail !== null)) {
        addError(report, `Browser achievement ${item.id} misrepresents source availability`);
      }
      if (item.officialDetail && unsafeOfficialDetail(item.officialDetail)) {
        addError(report, `Browser achievement ${item.id} contains unsafe official detail`);
      }
    }
  } catch (error) {
    addError(report, `Browser bundle cannot be loaded: ${error.message}`);
  }

  if (manifest.counts.sourceRecords !== 321
    || manifest.counts.teachers !== 102
    || manifest.counts.achievements !== 219) {
    addError(report, "Manifest counts do not match required source counts");
  }

  report.valid = report.errors.length === 0;
  writeJson(path.join(outputRoot, "validation-report.json"), report);
  if (!report.valid) throwValidation(report, outputRoot);
  return report;
}

function throwValidation(report, outputRoot) {
  try {
    writeJson(path.join(outputRoot, "validation-report.json"), report);
  } catch (_) {
    // Preserve the primary validation failure.
  }
  const error = new Error(`Catalog validation failed with ${report.errors.length} error(s)`);
  error.report = report;
  throw error;
}

module.exports = { validateCatalogFiles };
