const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function stableId(type, university, sourcePath) {
  const universityCode = university === "福州大学" ? "fzu" : "zju";
  return `${type}-${universityCode}-${sha256(sourcePath).slice(0, 16)}`;
}

function walkFiles(directory, predicate = () => true) {
  const results = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(absolutePath, predicate));
    } else if (predicate(absolutePath)) {
      results.push(absolutePath);
    }
  }
  return results.sort((a, b) => a.localeCompare(b, "zh-CN"));
}

function ensureDirectory(directory) {
  fs.mkdirSync(directory, { recursive: true });
}

function writeJson(filePath, value) {
  ensureDirectory(path.dirname(filePath));
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function normalizeWhitespace(value) {
  return String(value || "")
    .replace(/\u00a0/g, " ")
    .replace(/[\t ]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

module.exports = {
  ensureDirectory,
  normalizeWhitespace,
  readJson,
  sha256,
  stableId,
  unique,
  walkFiles,
  writeJson
};
