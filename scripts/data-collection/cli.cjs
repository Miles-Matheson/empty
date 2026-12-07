const path = require("path");

const { assembleLocalCatalog } = require("./catalog-builder.cjs");
const { collectAllAchievementDetails, collectAllTeacherProfiles } = require("./collection-runner.cjs");
const { createTech110HttpClient } = require("./tech110-http-client.cjs");
const { writeDocumentation } = require("./docs-writer.cjs");
const { writeCatalogOutputs } = require("./output-builder.cjs");
const { validateCatalogFiles } = require("./validator.cjs");

const rootDirectory = path.resolve(__dirname, "../..");
const outputRoot = path.join(rootDirectory, "data", "collected");
const browserBundlePath = path.join(rootDirectory, "assets", "js", "collected-data.js");
const repositoryBundlePath = path.join(rootDirectory, "assets", "js", "repository-data.js");
const docsPath = path.join(rootDirectory, "docs", "data-catalog.md");
const command = process.argv[2];
const refresh = process.argv.includes("--refresh");

async function collect() {
  const catalog = assembleLocalCatalog(rootDirectory);
  const teacherReport = await collectAllTeacherProfiles(rootDirectory, {
    outputRoot,
    refresh,
    catalog,
    throwOnFailure: false
  });
  const achievementClient = createTech110HttpClient();
  const achievementReport = await collectAllAchievementDetails(rootDirectory, {
    outputRoot,
    refresh,
    catalog,
    client: achievementClient,
    throwOnFailure: false
  });
  process.stdout.write(`Collected ${teacherReport.completeProfiles}/${teacherReport.totalTeachers} profiles and ${teacherReport.capturedSections} sections.\n`);
  process.stdout.write(`Collected ${achievementReport.available} available, ${achievementReport.restricted} restricted, and ${achievementReport.unavailable} unavailable achievement details.\n`);
  const failures = teacherReport.failures.length + achievementReport.failures.length;
  if (failures) {
    const error = new Error(`Collection failed for ${failures} record(s); see collection reports`);
    error.teacherReport = teacherReport;
    error.achievementReport = achievementReport;
    throw error;
  }
  return { teacherReport, achievementReport };
}

function build() {
  const localCatalog = assembleLocalCatalog(rootDirectory);
  const catalog = writeCatalogOutputs(rootDirectory, localCatalog, {
    outputRoot,
    browserBundlePath,
    repositoryBundlePath,
    requireWebSnapshots: true
  });
  writeDocumentation(catalog, { outputRoot, docsPath });
  process.stdout.write(`Built ${catalog.teachers.length} teachers and ${catalog.achievements.length} achievements.\n`);
  return catalog;
}

function validate() {
  const report = validateCatalogFiles(rootDirectory, {
    outputRoot,
    browserBundlePath,
    requireWebSnapshots: true
  });
  process.stdout.write(`Validated ${report.checks.sourceHashRoundTrips} source records and ${report.checks.completeWebProfiles} web profiles.\n`);
  return report;
}

async function main() {
  if (command === "collect") return collect();
  if (command === "build") return build();
  if (command === "validate") return validate();
  if (command === "all") {
    await collect();
    build();
    return validate();
  }
  throw new Error("Usage: cli.cjs <collect|build|validate|all> [--refresh]");
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exitCode = 1;
});
