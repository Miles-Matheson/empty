const path = require("path");

const {
  collectSourceRecords,
  parseAchievementMarkdown,
  parseTeacherMarkdown
} = require("./local-data.cjs");
const { deriveTags } = require("./taxonomy.cjs");
const { classifySection } = require("./web-parsers.cjs");

const ACHIEVEMENT_FIELDS = [
  "completionUnits",
  "achievers",
  "registrationAuthority",
  "achievementType",
  "registrationYear",
  "researchPeriod",
  "registrationDate",
  "evaluationForm",
  "registrationId",
  "achievementLevel",
  "collaborationUnits",
  "keywords"
];

function countByUniversity(records, entityType, university) {
  return records.filter(
    (record) => record.entityType === entityType && record.collectionUniversity === university
  ).length;
}

function duplicates(records, selector) {
  const values = new Map();
  for (const record of records) {
    const value = selector(record);
    if (!value) continue;
    if (!values.has(value)) values.set(value, []);
    values.get(value).push(record.id);
  }
  return [...values.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([value, ids]) => ({ value, ids }))
    .sort((a, b) => a.value.localeCompare(b.value, "zh-CN"));
}

function teacherSearchText(record, rawMarkdown) {
  return [
    record.name,
    ...record.titles,
    ...record.affiliations,
    ...record.researchDirections,
    rawMarkdown
  ].join("\n");
}

function achievementSearchText(record) {
  const fieldValues = Object.values(record.fields).flatMap((field) => {
    if (!field) return [];
    if (field.values) return field.values;
    return field.rawValue ? [field.rawValue] : [];
  });
  return [record.title, ...fieldValues, record.summary ? record.summary.rawValue : ""].join("\n");
}

function assembleLocalCatalog(rootDirectory) {
  const sourceRecords = collectSourceRecords(rootDirectory);
  const teachers = [];
  const achievements = [];

  for (const source of sourceRecords) {
    const context = {
      sourcePath: source.sourcePath,
      collectionUniversity: source.collectionUniversity
    };
    if (source.entityType === "teacher") {
      const teacher = parseTeacherMarkdown(source.rawMarkdown, context);
      teacher.sourceRecordId = source.id;
      teacher.legacySections = teacher.legacySections.map((section) => ({
        ...section,
        category: classifySection(section.sourceTitle)
      }));
      teacher.derived = deriveTags(teacherSearchText(teacher, source.rawMarkdown));
      teachers.push(teacher);
    } else {
      const achievement = parseAchievementMarkdown(source.rawMarkdown, context);
      achievement.sourceRecordId = source.id;
      achievement.derived = deriveTags(achievementSearchText(achievement));
      achievements.push(achievement);
    }
  }

  const achievementFieldCoverage = {};
  for (const fieldName of ACHIEVEMENT_FIELDS) {
    const present = achievements.filter((record) => record.fields[fieldName] !== null).length;
    achievementFieldCoverage[fieldName] = {
      present,
      missing: achievements.length - present,
      total: achievements.length
    };
  }

  const manifest = {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    sourceRoot: "采集数据",
    counts: {
      sourceRecords: sourceRecords.length,
      teachers: teachers.length,
      achievements: achievements.length,
      byUniversity: {
        "福州大学": {
          teachers: countByUniversity(sourceRecords, "teacher", "福州大学"),
          achievements: countByUniversity(sourceRecords, "achievement", "福州大学")
        },
        "浙江大学": {
          teachers: countByUniversity(sourceRecords, "teacher", "浙江大学"),
          achievements: countByUniversity(sourceRecords, "achievement", "浙江大学")
        }
      }
    },
    sourceFiles: sourceRecords.map(({ rawMarkdown, ...metadata }) => metadata)
  };

  const quality = {
    generatedAt: manifest.generatedAt,
    achievementFieldCoverage,
    missingAchievementFields: ACHIEVEMENT_FIELDS.map((fieldName) => ({
      field: fieldName,
      recordIds: achievements.filter((record) => record.fields[fieldName] === null).map((record) => record.id)
    })).filter((item) => item.recordIds.length > 0),
    duplicateTeacherNames: duplicates(teachers, (record) => record.name),
    duplicateRegistrationIds: duplicates(
      achievements,
      (record) => record.fields.registrationId && record.fields.registrationId.rawValue
    ),
    truncatedSourceText: sourceRecords
      .filter((record) => /如需了解更多详情或获取平台服务支持，请通过以下方式联/.test(record.rawMarkdown))
      .map((record) => ({ id: record.id, sourcePath: record.sourcePath })),
    unclassifiedLegacySections: teachers.flatMap((teacher) =>
      teacher.legacySections
        .filter((section) => section.category === "other")
        .map((section) => ({ teacherId: teacher.id, sourceTitle: section.sourceTitle }))
    )
  };

  return { sourceRecords, teachers, achievements, manifest, quality };
}

module.exports = { ACHIEVEMENT_FIELDS, assembleLocalCatalog };
