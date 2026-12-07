const fs = require("fs");
const path = require("path");
const MarkdownIt = require("markdown-it");

const { extractExplicitRoles } = require("./fact-extractors.cjs");
const { sha256, stableId, unique, walkFiles } = require("./utils.cjs");

const markdown = new MarkdownIt({ html: true, linkify: true });

const ACHIEVEMENT_FIELD_MAP = {
  "完成单位": ["completionUnits", "list"],
  "成果完成人": ["achievers", "list"],
  "批准登记单位": ["registrationAuthority", "scalar"],
  "成果类型": ["achievementType", "scalar"],
  "成果登记年份": ["registrationYear", "scalar"],
  "研究起止时间": ["researchPeriod", "period"],
  "登记日期": ["registrationDate", "scalar"],
  "评价形式": ["evaluationForm", "scalar"],
  "批准登记号": ["registrationId", "scalar"],
  "成果水平": ["achievementLevel", "scalar"],
  "合作完成单位": ["collaborationUnits", "list"],
  "关键词": ["keywords", "list"]
};

function classifySource(sourcePath) {
  const normalized = sourcePath.split(path.sep).join("/");
  const collectionUniversity = normalized.includes("/福州大学/") ? "福州大学" : "浙江大学";
  const entityType = normalized.includes("科技成果采集") ? "achievement" : "teacher";
  return { collectionUniversity, entityType };
}

function collectSourceRecords(rootDirectory) {
  const sourceRoot = path.join(rootDirectory, "采集数据");
  return walkFiles(sourceRoot, (filePath) => filePath.endsWith(".md")).map((filePath) => {
    const buffer = fs.readFileSync(filePath);
    const sourcePath = path.relative(rootDirectory, filePath).split(path.sep).join("/");
    const { collectionUniversity, entityType } = classifySource(sourcePath);
    return {
      id: stableId(entityType, collectionUniversity, sourcePath),
      entityType,
      collectionUniversity,
      sourcePath,
      sourceBytes: buffer.length,
      sha256: sha256(buffer),
      rawMarkdown: buffer.toString("utf8")
    };
  });
}

function rawField(rawValue, kind) {
  if (kind === "list") {
    return {
      rawValue,
      values: rawValue.split(/[;；]/).map((value) => value.trim()).filter(Boolean)
    };
  }
  if (kind === "period") {
    const match = rawValue.match(/^(\d{4}-\d{2})(?:至|—|-)(\d{4}-\d{2})$/);
    return {
      rawValue,
      start: match ? match[1] : null,
      end: match ? match[2] : null
    };
  }
  return { rawValue, value: rawValue };
}

function parseAchievementMarkdown(rawMarkdown, context) {
  const fields = {};
  for (const [key] of Object.values(ACHIEVEMENT_FIELD_MAP)) fields[key] = null;

  const lines = rawMarkdown.split(/\r?\n/);
  const firstNonEmptyLine = lines.find((line) => line.trim()) || "";
  const sourceUrlMatch = firstNonEmptyLine.trim().match(
    /^https:\/\/www\.tech110\.net\/achievementDetail\/detail\/(\d+)\?tenantid=1$/
  );
  const titleLine = lines.find((line) => /^#\s+/.test(line));
  const title = titleLine ? titleLine.replace(/^#\s+/, "").trim() : path.basename(context.sourcePath, ".md");

  for (const line of lines) {
    const match = line.match(/^([^#\s][^：]{0,40})：(.*)$/);
    if (!match || !ACHIEVEMENT_FIELD_MAP[match[1]]) continue;
    const [key, kind] = ACHIEVEMENT_FIELD_MAP[match[1]];
    fields[key] = rawField(match[2].trim(), kind);
  }

  const summaryHeading = rawMarkdown.search(/^##\s+成果简介：\s*$/m);
  let summary = null;
  if (summaryHeading >= 0) {
    const afterHeading = rawMarkdown.slice(summaryHeading).replace(/^##\s+成果简介：\s*\r?\n/, "");
    summary = { rawValue: afterHeading.trim() };
  }

  return {
    id: stableId("achievement", context.collectionUniversity, context.sourcePath),
    entityType: "achievement",
    collectionUniversity: context.collectionUniversity,
    title,
    sourceUrls: sourceUrlMatch ? [sourceUrlMatch[0]] : [],
    fields,
    summary,
    derived: [],
    provenance: {
      sourceType: "collected-markdown",
      sourcePath: context.sourcePath,
      sha256: sha256(Buffer.from(rawMarkdown, "utf8"))
    }
  };
}

function markdownLinks(rawMarkdown) {
  const links = [];
  const tokens = markdown.parse(rawMarkdown, {});
  const visit = (tokenList) => {
    for (const token of tokenList) {
      if (token.type === "link_open") {
        const href = token.attrGet("href");
        if (href) links.push(href);
      }
      if (token.children) visit(token.children);
    }
  };
  visit(tokens);
  for (const match of rawMarkdown.matchAll(/https?:\/\/[^)\]\s*]+/g)) links.push(match[0]);
  return unique(links.map((link) => link.replace(/\r$/, "")));
}

function extractResearchDirections(rawMarkdown) {
  const results = [];
  const lines = rawMarkdown.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].replace(/[*_]/g, "").trim();
    const inline = line.match(/研究方向\s*[：:]\s*(.+)$/);
    if (inline) results.push(...inline[1].split(/[、，,；;]/).map((value) => value.trim()));
    if (/^-?\s*研究方向\s*$/.test(line)) {
      for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
        const candidate = lines[cursor];
        if (!candidate.trim()) break;
        const item = candidate.match(/^\s*-\s+(?:\*\*·\*\*\s*)?(.+)$/);
        if (!item) break;
        results.push(item[1].replace(/[*_]/g, "").trim());
      }
    }
  }
  return unique(results.filter(Boolean));
}

function extractSections(rawMarkdown) {
  const lines = rawMarkdown.split(/\r?\n/);
  const sections = [];
  let current = { sourceTitle: "正文", category: "other", rawMarkdown: "" };
  for (const line of lines) {
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      if (current.rawMarkdown.trim()) sections.push(current);
      current = {
        sourceTitle: heading[1].replace(/[*_]/g, "").trim(),
        category: "other",
        rawMarkdown: ""
      };
    } else {
      current.rawMarkdown += `${line}\n`;
    }
  }
  if (current.rawMarkdown.trim()) sections.push(current);
  return sections;
}

function parseTeacherMarkdown(rawMarkdown, context) {
  const filename = path.basename(context.sourcePath, ".md");
  const name = filename.replace(/[。\s]+$/g, "");
  const head = rawMarkdown.split(/\r?\n/).slice(0, 45).join("\n");
  const titleCandidates = [
    "中国工程院院士",
    "教授级高工",
    "正高级实验师",
    "求是特聘教授",
    "教授",
    "副教授",
    "研究员",
    "副研究员",
    "博士生导师",
    "硕士生导师"
  ];
  const titles = titleCandidates.filter((title) => head.includes(title));
  const emails = unique(
    [...rawMarkdown.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)].map((match) => match[0])
  );
  const phones = unique(
    [...rawMarkdown.matchAll(/(?:\+?86[-\s]?)?(?:\(?0?\d{2,3}\)?[-\s]?)?\d{7,11}(?:-\d+)?/g)]
      .map((match) => match[0].trim())
      .filter((value) => /电话|手机/.test(rawMarkdown.slice(Math.max(0, rawMarkdown.indexOf(value) - 12), rawMarkdown.indexOf(value))))
  );
  const affiliations = unique(
    [...rawMarkdown.matchAll(/(?:^|\n)\s*(?:-\s*)?单位(?:\s*[:：])?\s*(?:\r?\n\s*)?\[([^\]]+)\]/g)].map(
      (match) => match[1].trim()
    )
  );
  const addresses = unique(
    [...rawMarkdown.matchAll(/(?:^|\n)\s*-?\s*地址\s*[:：]?\s*([^\r\n]+)/g)].map((match) => match[1].trim())
  );

  return {
    id: stableId("teacher", context.collectionUniversity, context.sourcePath),
    entityType: "teacher",
    collectionUniversity: context.collectionUniversity,
    name,
    aliases: filename === name ? [] : [filename],
    degrees: unique(["博士", "硕士", "学士"].filter((degree) => head.includes(degree))),
    titles,
    roles: extractExplicitRoles(rawMarkdown),
    affiliations,
    contacts: { emails, phones, addresses, websites: markdownLinks(rawMarkdown) },
    researchDirections: extractResearchDirections(rawMarkdown),
    legacySections: extractSections(rawMarkdown),
    sections: [],
    sourceUrls: markdownLinks(rawMarkdown),
    media: [],
    derived: [],
    provenance: {
      sourceType: "collected-markdown",
      sourcePath: context.sourcePath,
      sha256: sha256(Buffer.from(rawMarkdown, "utf8"))
    }
  };
}

module.exports = {
  collectSourceRecords,
  parseAchievementMarkdown,
  parseTeacherMarkdown
};
