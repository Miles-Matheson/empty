const fs = require("fs");
const path = require("path");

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

function hasValue(value) {
  if (value === null || value === undefined || value === "") return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return true;
}

function compactObject(entries) {
  return Object.keys(entries).reduce((result, key) => {
    if (hasValue(entries[key])) result[key] = entries[key];
    return result;
  }, {});
}

function firstHttpUrl(urls) {
  return (urls || []).find((url) => /^https?:\/\//.test(url || "")) || undefined;
}

function copyDerived(items) {
  return (items || []).map((item) => compactObject({
    taxonomy: item.taxonomy,
    value: item.value,
    ruleId: item.ruleId,
    evidence: item.evidence
  })).filter((item) => Object.keys(item).length > 0);
}

function projectTeacher(teacher) {
  const current = teacher.currentFacts || {};
  const approvedPhoto = (teacher.media || []).find((item) => (
    item.status === "downloaded" && item.reviewStatus === "approved" && item.localPath
  ));
  const currentTitles = current.titles || [];
  const currentRoles = current.roles || [];
  const currentResearch = current.researchDirections || [];

  return compactObject({
    id: teacher.id,
    name: teacher.name,
    collectionUniversity: teacher.collectionUniversity,
    affiliations: teacher.affiliations || [],
    titles: currentTitles.length ? currentTitles : (teacher.titles || []),
    roles: currentRoles.length ? currentRoles : (teacher.roles || []),
    researchDirections: currentResearch.length ? currentResearch : (teacher.researchDirections || []),
    derived: copyDerived(teacher.derived),
    photo: approvedPhoto ? { localPath: approvedPhoto.localPath } : undefined,
    sourceUrl: current.sourceUrl || firstHttpUrl(teacher.sourceUrls)
  });
}

function projectAchievementFields(fields) {
  const source = fields || {};
  return ACHIEVEMENT_FIELDS.reduce((result, key) => {
    if (hasValue(source[key])) result[key] = source[key];
    return result;
  }, {});
}

function projectAchievement(achievement) {
  const summary = achievement.summary && achievement.summary.rawValue;
  const sourceStatus = achievement.sourceDetail && achievement.sourceDetail.status;

  return compactObject({
    id: achievement.id,
    title: achievement.title,
    collectionUniversity: achievement.collectionUniversity,
    fields: projectAchievementFields(achievement.fields),
    summary: summary ? { rawValue: summary } : undefined,
    derived: copyDerived(achievement.derived),
    sourceUrls: (achievement.sourceUrls || []).slice(),
    sourceStatus
  });
}

function createRepositoryProjection(catalog) {
  const manifest = catalog.manifest || {};
  return {
    schemaVersion: manifest.schemaVersion,
    generatedAt: manifest.generatedAt,
    teachers: (catalog.teachers || []).map(projectTeacher),
    achievements: (catalog.achievements || []).map(projectAchievement)
  };
}

function writeRepositoryBundle(filePath, projection) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(
    filePath,
    `(function () {\n`
      + `  function deepFreeze(value) {\n`
      + `    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;\n`
      + `    Object.freeze(value);\n`
      + `    Object.keys(value).forEach(function (key) { deepFreeze(value[key]); });\n`
      + `    return value;\n`
      + `  }\n`
      + `  window.KZ_REPOSITORY_DATA = deepFreeze(${JSON.stringify(projection)});\n`
      + `}());\n`,
    "utf8"
  );
}

module.exports = {
  ACHIEVEMENT_FIELDS,
  createRepositoryProjection,
  projectAchievement,
  projectTeacher,
  writeRepositoryBundle
};
