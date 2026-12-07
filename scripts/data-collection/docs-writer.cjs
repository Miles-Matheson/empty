const fs = require("fs");
const path = require("path");

const { ensureDirectory } = require("./utils.cjs");

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function coverageRows(coverage) {
  return Object.entries(coverage || {})
    .map(([field, stats]) => `| \`${field}\` | ${stats.present} | ${stats.missing} | ${stats.total} |`)
    .join("\n");
}

function writeDocumentation(catalog, options) {
  const outputRoot = options.outputRoot;
  const docsPath = options.docsPath;
  ensureDirectory(path.dirname(docsPath));
  ensureDirectory(outputRoot);
  const achievementSource = catalog.quality.achievementSourceCoverage || {};
  const achievementConflicts = catalog.quality.achievementOnlineArchiveConflicts || [];

  const markdown = `# 两校教师与科技成果数据目录

生成时间：${catalog.manifest.generatedAt}

## 数据规模

| 数据类型 | 数量 |
| --- | ---: |
| 原始 Markdown | ${catalog.manifest.counts.sourceRecords} |
| 教师 | ${catalog.manifest.counts.teachers} |
| 科技成果 | ${catalog.manifest.counts.achievements} |
| 完整官方主页快照 | ${catalog.manifest.webCollection.completeProfiles} |
| 已采集教师栏目 | ${catalog.manifest.webCollection.capturedSections} |

## 数据文件

- \`data/collected/raw-records.json\`：321 份原始 Markdown 的无损档案，包含源路径、字节数和 SHA-256。
- \`data/collected/teachers.json\`：教师事实、完整栏目、来源、福州大学媒体及保守衍生标签。
- \`data/collected/achievements.json\`：成果登记事实、完整简介、来源及保守衍生标签。
- \`data/collected/indexes.json\`：按学校、年份、成果类型和产业标签建立的 ID 索引。
- \`data/collected/field-dictionary.json\`：教师、栏目、成果和原始档案的可机读字段字典。
- \`data/collected/quality-report.json\`：覆盖率、缺失记录、冲突、重复标识、截断文本、媒体和未分类栏目。
- \`data/collected/achievement-collection-report.json\`：44 个官方成果来源的 available/restricted/unavailable 状态、代码和失败清单。
- \`assets/js/collected-data.js\`：静态页面可直接加载的 \`window.KZ_COLLECTED_DATA\`，不含原始远程 HTML。

## TeacherRecord

| 字段 | 含义 |
| --- | --- |
| \`id\` | 类型、学校和源路径哈希生成的稳定唯一标识 |
| \`name / aliases\` | 姓名及源文件名别名，同名教师不合并 |
| \`degrees / titles / roles\` | 原文明确出现的学历、职称和职务 |
| \`affiliations\` | 学院、院系或所属单位 |
| \`contacts\` | 公开邮箱、电话、地址和链接 |
| \`researchDirections\` | 原文明确列出的研究方向 |
| \`legacySections\` | 原始采集文档的栏目和 Markdown |
| \`sections\` | 官方主页当前全部栏目，含原栏目名、标准类别、安全 HTML、完整文本、抓取时间和快照指针 |
| \`currentFacts\` | 在线官方快照中抽取的当前事实，保留时间与来源 |
| \`media / attachments\` | 仅福州大学允许归档的页内图片与附件 |
| \`derived\` | 规则 ID、证据和保守产业标签，不含评分 |
| \`provenance / webSnapshot\` | 原始文档与在线快照的路径、哈希和时间 |

## AchievementRecord

\`fields\` 同时保存 \`rawValue\` 和拆分后的值，覆盖完成单位、完成人、登记单位、成果类型、年份、研究时间、登记日期、评价形式、登记号、成果水平、合作单位与关键词。缺失字段固定为 \`null\`；\`collectionUniversity\` 只代表采集归属，不代表完成单位。

\`sourceUrls\` 只接受 Markdown 第一个非空行的固定 Tech110 详情 URL。\`sourceDetail\` 保留访问状态和审计快照引用；只有 API 返回 \`code: 200\` 且包含 \`data\` 时才生成 \`officialDetail\`。在线值与归档值分开保存，不互相覆盖；\`restricted\` 不计为正文完整。浏览器包只含来源 URL、访问状态和安全的官方详情投影。

本轮不下载成果媒体或附件，只保留官方链接；允许协议仅为 \`http\`、\`https\`、\`mailto\` 和 \`tel\`。

## 成果字段覆盖率

| 字段 | 有值 | 缺失 | 总数 |
| --- | ---: | ---: | ---: |
${coverageRows(catalog.quality.achievementFieldCoverage)}

## 质量摘要

- 官方主页完整率：${catalog.quality.webCoverage.complete}/${catalog.manifest.counts.teachers}
- 教师栏目数：${catalog.quality.webCoverage.capturedSections}
- 同名教师组：${catalog.quality.duplicateTeacherNames.length}
- 重复成果登记号组：${catalog.quality.duplicateRegistrationIds.length}
- 缺失字段组：${catalog.quality.missingAchievementFields.length}
- 历史与当前值冲突：${catalog.quality.conflictingCurrentFacts.length}
- 成果官方来源：${achievementSource.linked || 0}，无来源 ${achievementSource.withoutSourceUrl || 0}，可访问 ${achievementSource.available || 0}，受限 ${achievementSource.restricted || 0}，不可用 ${achievementSource.unavailable || 0}
- 成果在线与归档冲突：${achievementConflicts.length}
- 未分类在线栏目：${catalog.quality.unclassifiedWebSections.length}
- 媒体引用：${catalog.quality.media.totalReferences}，成功 ${catalog.quality.media.downloaded}，robots 阻止 ${catalog.quality.media.blockedByRobots}，其他失败 ${catalog.quality.media.failed}
- 媒体文件：签名校验通过 ${catalog.quality.media.fileValidation.valid}，无效 ${catalog.quality.media.fileValidation.invalid}，响应类型与签名不一致 ${catalog.quality.media.fileValidation.advertisedTypeMismatches.length}

## 重新生成

\`npm run data:collect -- --refresh\` 重新访问官方教师主页和 44 个成果来源；不带 \`--refresh\` 时复用完整、受限或不可用审计快照。随后运行 \`npm run data:build\` 和 \`npm run data:validate\`。
`;
  fs.writeFileSync(docsPath, markdown, "utf8");

  const photoCards = catalog.teachers
    .filter((teacher) => teacher.collectionUniversity === "福州大学")
    .map((teacher) => {
      const photo = (teacher.media || []).find(
        (item) => item.status === "downloaded"
          && item.profilePhotoCandidate
          && item.reviewStatus === "approved"
      );
      return `<article class="card">
        ${photo ? `<img src="${escapeHtml(photo.localPath)}" alt="${escapeHtml(teacher.name)}">` : '<div class="missing">无可用照片</div>'}
        <h2>${escapeHtml(teacher.name)}</h2>
        <code>${escapeHtml(teacher.id)}</code>
        <a href="${escapeHtml(teacher.sourceUrls[0] || "#")}">官方主页</a>
      </article>`;
    }).join("\n");
  const contactSheet = `<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>福州大学教师照片核对表</title><style>
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;margin:24px;color:#172033;background:#f4f6f8}h1{font-size:24px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px}.card{background:#fff;border:1px solid #dfe3e8;border-radius:6px;padding:12px;min-width:0}.card img,.missing{width:100%;aspect-ratio:3/4;object-fit:contain;background:#eef1f4}.missing{display:grid;place-items:center;color:#687386}.card h2{font-size:16px;margin:10px 0 4px}.card code{display:block;font-size:10px;overflow-wrap:anywhere}.card a{display:inline-block;margin-top:8px;font-size:12px;color:#1468ff}</style></head>
<body><h1>福州大学教师照片核对表</h1><p>仅展示官方页面允许下载且已通过照片审核的图片。</p><div class="grid">${photoCards}</div></body></html>`;
  fs.writeFileSync(path.join(outputRoot, "photo-contact-sheet.html"), contactSheet, "utf8");
}

module.exports = { writeDocumentation };
