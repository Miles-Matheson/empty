const path = require("path");

const { assembleLocalCatalog } = require("./catalog-builder.cjs");
const { collectAchievementDetail } = require("./achievement-collector.cjs");
const { RateLimitedHttpClient } = require("./http-client.cjs");
const { collectFzuTeacher, collectZjuTeacher } = require("./profile-collector.cjs");
const { RobotsPolicy } = require("./robots-policy.cjs");
const { writeJson } = require("./utils.cjs");

async function collectAllTeacherProfiles(rootDirectory, options = {}) {
  const outputRoot = options.outputRoot || path.join(rootDirectory, "data", "collected");
  const catalog = options.catalog || assembleLocalCatalog(rootDirectory);
  const client = options.client || new RateLimitedHttpClient({ minimumIntervalMs: 500, timeoutMs: 30000 });
  const robotsPolicy = options.robotsPolicy || new RobotsPolicy({ client, outputRoot });
  const collectors = options.collectors || {
    fzu: (teacher) => collectFzuTeacher(teacher, {
      client,
      robotsPolicy,
      outputRoot,
      refresh: options.refresh === true
    }),
    zju: (teacher) => collectZjuTeacher(teacher, {
      client,
      robotsPolicy,
      outputRoot,
      refresh: options.refresh === true
    })
  };
  const startedAt = new Date().toISOString();
  const failures = [];
  const profiles = [];

  for (let index = 0; index < catalog.teachers.length; index += 1) {
    const teacher = catalog.teachers[index];
    if (!options.quiet) {
      process.stdout.write(`[${index + 1}/${catalog.teachers.length}] ${teacher.collectionUniversity} ${teacher.name}\n`);
    }
    try {
      const collector = teacher.collectionUniversity === "福州大学" ? collectors.fzu : collectors.zju;
      profiles.push(await collector(teacher));
    } catch (error) {
      failures.push({
        teacherId: teacher.id,
        name: teacher.name,
        university: teacher.collectionUniversity,
        message: error.message
      });
      if (!options.quiet) process.stderr.write(`  failed: ${error.message}\n`);
    }
  }

  const report = {
    startedAt,
    finishedAt: new Date().toISOString(),
    totalTeachers: catalog.teachers.length,
    completeProfiles: profiles.filter((profile) => profile.complete).length,
    capturedSections: profiles.reduce((total, profile) => total + (profile.sections || []).length, 0),
    mediaReferences: profiles.reduce(
      (total, profile) => total + (profile.media || []).length + (profile.attachments || []).length,
      0
    ),
    failures
  };
  writeJson(path.join(outputRoot, "collection-report.json"), report);
  if (failures.length && options.throwOnFailure !== false) {
    const error = new Error(`Teacher profile collection failed for ${failures.length} teacher(s)`);
    error.report = report;
    throw error;
  }
  return report;
}

async function collectAllAchievementDetails(rootDirectory, options = {}) {
  const outputRoot = options.outputRoot || path.join(rootDirectory, "data", "collected");
  const catalog = options.catalog || assembleLocalCatalog(rootDirectory);
  const client = options.client || new RateLimitedHttpClient({ minimumIntervalMs: 500, timeoutMs: 30000 });
  const robotsPolicy = options.robotsPolicy || new RobotsPolicy({ client, outputRoot });
  const collector = options.collector || ((achievement) => collectAchievementDetail(achievement, {
    client,
    robotsPolicy,
    outputRoot,
    refresh: options.refresh === true,
    bearerToken: options.bearerToken
  }));
  const linkedAchievements = catalog.achievements.filter((achievement) => (
    achievement.sourceUrls && achievement.sourceUrls.length > 0
  ));
  const startedAt = new Date().toISOString();
  const items = [];
  const failures = [];

  for (let index = 0; index < linkedAchievements.length; index += 1) {
    const achievement = linkedAchievements[index];
    const sourceUrl = achievement.sourceUrls[0];
    if (!options.quiet) {
      process.stdout.write(`[${index + 1}/${linkedAchievements.length}] 成果 ${achievement.title}\n`);
    }
    try {
      const result = await collector(achievement);
      items.push({
        achievementId: achievement.id,
        title: achievement.title,
        url: sourceUrl,
        status: result.status,
        code: result.code === undefined ? null : result.code
      });
    } catch (error) {
      const failure = {
        achievementId: achievement.id,
        title: achievement.title,
        url: sourceUrl,
        message: error.message
      };
      failures.push(failure);
      if (!options.quiet) process.stderr.write(`  failed: ${error.message}\n`);
    }
  }

  const report = {
    startedAt,
    finishedAt: new Date().toISOString(),
    totalAchievements: catalog.achievements.length,
    linked: linkedAchievements.length,
    withoutSourceUrl: catalog.achievements.length - linkedAchievements.length,
    available: items.filter((item) => item.status === "available").length,
    restricted: items.filter((item) => item.status === "restricted").length,
    unavailable: items.filter((item) => item.status === "unavailable").length,
    items,
    failures
  };
  writeJson(path.join(outputRoot, "achievement-collection-report.json"), report);
  if (failures.length && options.throwOnFailure !== false) {
    const error = new Error(`Achievement detail collection failed for ${failures.length} achievement(s)`);
    error.report = report;
    throw error;
  }
  return report;
}

module.exports = { collectAllAchievementDetails, collectAllTeacherProfiles };
