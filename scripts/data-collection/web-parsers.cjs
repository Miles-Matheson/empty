const cheerio = require("cheerio");
const sanitizeHtml = require("sanitize-html");

const { normalizeWhitespace, sha256, unique } = require("./utils.cjs");

const ALLOWED_URL_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);
const SENSITIVE_QUERY_PARAMETER_NAMES = new Set([
  "token",
  "accesstoken",
  "authtoken",
  "authorization",
  "key",
  "apikey",
  "ticket",
  "passticket",
  "secret",
  "password",
  "credential",
  "signature"
]);
const RELATIVE_URL_BASE = "https://relative-url.invalid/";

const SECTION_RULES = [
  ["profile", /个人简介|基本信息|教育和研究经历|研究经历/i],
  ["publications", /发表论文|学术论文|代表性论文|论文集|教材与论文|论文发表/i],
  ["news", /新闻|动态|news/i],
  ["invitedTalks", /邀请报告|学术报告|会议报告|演讲与报告|讲座报告|国际会议/i],
  ["patents", /专利/i],
  ["awards", /奖励|荣誉|获奖/i],
  ["academicActivities", /学术活动|学术交流|学术服务|学术兼职|学术任职/i],
  ["researchDirections", /研究方向|研究兴趣|研究领域|主要研究工作/i],
  ["teachingCourses", /教学|课程|教材/i],
  ["books", /出版著作|著作成果|出版教材|book/i],
  ["projects", /科研项目|研究项目|工作研究项目|承担项目|基金项目|科研$/i],
  ["researchResults", /研究与成果|研究成果|成果亮点|代表性成果|成果$/i],
  ["team", /团队|成员|学生|课题组成员|实验室成员|毕业生/i],
  ["recruitment", /招生|招聘|加入|招收博士后/i],
  ["laboratory", /实验室介绍|办公室/i],
  ["contact", /联系地址|联系方式|与我联系/i]
];

function classifySection(title) {
  const normalized = normalizeWhitespace(title);
  const rule = SECTION_RULES.find(([, pattern]) => pattern.test(normalized));
  return rule ? rule[0] : "other";
}

function normalizedQueryParameterName(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function hasSensitiveQueryParameter(url) {
  const names = [...url.searchParams.keys()];
  for (const part of url.search.slice(1).split(/[&;]/)) {
    if (!part) continue;
    const encodedName = part.split("=", 1)[0].replace(/\+/g, " ");
    try {
      names.push(decodeURIComponent(encodedName));
    } catch (_) {
      names.push(encodedName);
    }
  }
  return names.some((name) => (
    SENSITIVE_QUERY_PARAMETER_NAMES.has(normalizedQueryParameterName(name))
  ));
}

function resolveSafeUrl(value, baseUrl) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim(), baseUrl || RELATIVE_URL_BASE);
    if (!ALLOWED_URL_PROTOCOLS.has(url.protocol) || hasSensitiveQueryParameter(url)) return null;
    return url;
  } catch (_) {
    return null;
  }
}

function isSafeUrl(value, baseUrl) {
  return resolveSafeUrl(value, baseUrl) !== null;
}

function safeHtml(value, baseUrl) {
  return sanitizeHtml(value || "", {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "figure", "figcaption", "table", "thead", "tbody", "tfoot", "tr", "th", "td"]),
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      "*": ["colspan", "rowspan"]
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      a: (tagName, attribs) => {
        const transformed = { ...attribs, rel: "noopener noreferrer" };
        if (Object.prototype.hasOwnProperty.call(transformed, "href")
          && !isSafeUrl(transformed.href, baseUrl)) delete transformed.href;
        return { tagName, attribs: transformed };
      },
      img: (tagName, attribs) => {
        const transformed = { ...attribs };
        if (Object.prototype.hasOwnProperty.call(transformed, "src")
          && !isSafeUrl(transformed.src, baseUrl)) delete transformed.src;
        return { tagName, attribs: transformed };
      }
    }
  });
}

function htmlText(value) {
  const $ = cheerio.load(`<div id="text-root">${value || ""}</div>`);
  $("script,style,noscript").remove();
  return normalizeWhitespace($("#text-root").text()).replace(/\n+/g, "\n");
}

function extractLinks(value, baseUrl) {
  const $ = cheerio.load(`<div id="link-root">${value || ""}</div>`);
  const links = [];
  $("#link-root a[href]").each((_, element) => {
    const url = resolveSafeUrl($(element).attr("href"), baseUrl);
    if (url) links.push(url.href);
  });
  return unique(links);
}

function hasUnsafeUrlAttributes(value, baseUrl) {
  const $ = cheerio.load(`<div id="attribute-root">${value || ""}</div>`);
  let unsafe = false;
  $("#attribute-root [href],#attribute-root [src]").each((_, element) => {
    for (const attribute of ["href", "src"]) {
      const attributeValue = $(element).attr(attribute);
      if (attributeValue !== undefined && !isSafeUrl(attributeValue, baseUrl)) unsafe = true;
    }
  });
  return unsafe;
}

function reprojectRichText(value, fallbackSourceUrl) {
  if (!value || typeof value !== "object") return value;
  if (typeof value.rawHtml !== "string") {
    return {
      ...value,
      safeHtml: "",
      contentText: typeof value.contentText === "string" ? value.contentText : "",
      links: []
    };
  }
  const sourceUrl = value.sourceUrl || fallbackSourceUrl;
  return {
    ...value,
    safeHtml: safeHtml(value.rawHtml, sourceUrl),
    contentText: htmlText(value.rawHtml),
    links: extractLinks(value.rawHtml, sourceUrl)
  };
}

function normalizeTeacherSnapshotSafety(snapshot) {
  if (!snapshot || typeof snapshot !== "object") return snapshot;
  const result = {
    ...snapshot,
    sections: Array.isArray(snapshot.sections)
      ? snapshot.sections.map((section) => reprojectRichText(section, snapshot.sourceUrl))
      : snapshot.sections
  };
  for (const field of ["homepageOverview", "pageContent"]) {
    if (snapshot[field] && typeof snapshot[field] === "object") {
      result[field] = reprojectRichText(snapshot[field], snapshot.sourceUrl);
    }
  }
  return result;
}

function makeSection({ id, title, rawHtml, sourceUrl, modifiedAt = null }) {
  return {
    id: String(id),
    sourceTitle: normalizeWhitespace(title) || "未命名栏目",
    category: classifySection(title),
    rawHtml,
    rawHtmlSha256: sha256(Buffer.from(rawHtml || "", "utf8")),
    safeHtml: safeHtml(rawHtml, sourceUrl),
    contentText: htmlText(rawHtml),
    links: extractLinks(rawHtml, sourceUrl),
    sourceUrl,
    modifiedAt
  };
}

function normalizedValues(values) {
  return unique(values.map((value) => normalizeWhitespace(value)
    .replace(/^[|｜·•\s]+/, "")
    .replace(/[|｜\s]+$/, "")));
}

function elementTextWithout($, element, removeSelector) {
  const clone = $(element).clone();
  if (removeSelector) clone.find(removeSelector).remove();
  clone.find("script,style,noscript,img,b").remove();
  return normalizeWhitespace(clone.text()).replace(/\n+/g, " ");
}

function textsFor($, selector, removeSelector) {
  return normalizedValues($(selector).map((_, element) => (
    elementTextWithout($, element, removeSelector)
  )).get());
}

function legacyFieldValues($, label) {
  const normalizedLabel = label.replace(/[：:]/g, "");
  const values = [];
  $(".teacher-introductions > ul > li").each((_, element) => {
    const first = $(element).children("span").first();
    if (normalizeWhitespace(first.text()).replace(/[：:]/g, "") !== normalizedLabel) return;
    const clone = $(element).clone();
    clone.children("span").first().remove();
    clone.find("script,style,noscript,img,b").remove();
    values.push(normalizeWhitespace(clone.text()).replace(/\n+/g, " "));
  });
  return normalizedValues(values);
}

const ROLE_PATTERN = /(?:院长|主任(?!医师)|书记|处长|所长|系主任|负责人|首席|Dean|Director)/i;
const DEGREE_PATTERN = /^(?:[\u4e00-\u9fff]{0,6}(?:博士|硕士|学士)|Ph\.?\s*D\.?)$/i;

function isSeparator(value) {
  return !value || /^[|｜/\s]+$/.test(value);
}

function fieldValuesFromTemplate($) {
  let name = normalizeWhitespace($(".userBaseName").first().text())
    || normalizeWhitespace($(".teacher-introduction > span").first().text());
  if (!name && $(".teachersName-left").length) {
    name = elementTextWithout($, $(".teachersName-left").first(), "small,.zc");
  }
  if (!name && $(".teachers_name").length) {
    name = elementTextWithout($, $(".teachers_name").first(), ".zc");
  }

  const degreeCandidates = normalizedValues([
    ...textsFor($, ".personal_name > small"),
    ...textsFor($, ".dr small"),
    ...textsFor($, ".teachersName-left > small"),
    ...textsFor($, ".teachers_name .zc span")
  ]);
  const degrees = degreeCandidates.filter((value) => DEGREE_PATTERN.test(value));

  const titleCandidates = normalizedValues([
    ...textsFor($, ".personal_name .zc span"),
    ...textsFor($, ".professor"),
    ...textsFor($, ".supervisor span"),
    ...textsFor($, ".teachersName-left .zc span"),
    ...textsFor($, ".teachers_name .zc span")
  ]);
  const titles = titleCandidates.filter((value) => (
    !isSeparator(value) && !DEGREE_PATTERN.test(value) && !ROLE_PATTERN.test(value)
  ));

  const labeledAffiliations = legacyFieldValues($, "单位");
  const affiliations = normalizedValues([
    ...textsFor($, ".collegeName a"),
    ...labeledAffiliations
  ]);
  const roles = normalizedValues([
    ...textsFor($, ".workPost", "label"),
    ...legacyFieldValues($, "职务"),
    ...titleCandidates.filter((value) => ROLE_PATTERN.test(value))
  ]);
  const phones = normalizedValues([
    ...textsFor($, ".telephone", "label"),
    ...legacyFieldValues($, "电话")
  ]);
  const emails = normalizedValues([
    ...textsFor($, ".email", "label"),
    ...legacyFieldValues($, "邮箱")
  ]);
  const addresses = normalizedValues([
    ...textsFor($, ".address", "label"),
    ...legacyFieldValues($, "地址")
  ]);

  const researchSelectors = [
    ".personal_detail .yjfx .second_research > li",
    ".person-message .second_research > li",
    ".teachers_text .yjfx .second_research > li"
  ];
  let researchDirections = normalizedValues(researchSelectors.flatMap((selector) => textsFor($, selector)));
  if (!researchDirections.length) {
    researchDirections = normalizedValues([
      ...textsFor($, ".yjfx", "label,.fl"),
      ...legacyFieldValues($, "研究方向")
    ]);
  }

  const statsText = textsFor(
    $,
    ".amount,.updateTime,.update_time,.access-count,.pernalDetail_num,.see-number"
  ).join(" ");
  const updatedMatch = statsText.match(/更新时间\s*[：:]?\s*([0-9]{4}(?:[-/.][0-9]{1,2}){2})/);
  const visitMatch = statsText.match(/(?:总)?访问量\s*[：:]?\s*([0-9][0-9,]*)/);

  return {
    name: name || null,
    degrees,
    titles,
    affiliations,
    roles,
    phones,
    emails,
    addresses,
    researchDirections,
    updatedAt: updatedMatch ? updatedMatch[1] : null,
    visitCount: visitMatch ? Number(visitMatch[1].replace(/,/g, "")) : null
  };
}

function pushOverviewElements($, target, selector, requireLink) {
  $(selector).each((_, element) => {
    if (requireLink && !$(element).find("a[href]").length) return;
    const contained = target.some((parent) => parent === element || $.contains(parent, element));
    if (!contained) target.push(element);
  });
}

function overviewElements($) {
  const elements = [];
  if ($(".person-left").length) {
    pushOverviewElements($, elements, ".person-message");
    pushOverviewElements($, elements, ".person-link", true);
    pushOverviewElements($, elements, ".person-right .see-number");
  } else if ($("h3.column_name").length) {
    pushOverviewElements($, elements, ".teachersName");
    pushOverviewElements($, elements, ".teachers_text");
    pushOverviewElements($, elements, ".links", true);
  } else if ($(".personal_detail").length) {
    pushOverviewElements($, elements, ".personal_detail");
    pushOverviewElements($, elements, ".links", true);
    pushOverviewElements($, elements, ".updateTime,.amount");
  } else {
    pushOverviewElements($, elements, ".teachers_name");
    pushOverviewElements($, elements, ".teachers_text");
    pushOverviewElements($, elements, ".update_time");
    pushOverviewElements($, elements, ".links", true);
  }
  return elements;
}

function cleanOverviewHtml($, elements) {
  return elements.map((element) => {
    const clone = $(element).clone();
    clone.find("script,style,noscript,.person-code,.ewm,.person-list,#tab_nav,.tabNav,.indicate").remove();
    clone.find("img[src*='getQRcode'],img[alt*='二维码'],img[src*='/img/link.png']").remove();
    clone.find("*").addBack().contents().filter((_, node) => node.type === "comment").remove();
    return $.html(clone);
  }).join("");
}

function makeHomepageOverview($, sourceUrl) {
  const rawHtml = cleanOverviewHtml($, overviewElements($));
  const linkHtml = $(".links,.person-link").map((_, element) => $.html(element)).get().join("");
  return {
    rawHtml,
    rawHtmlSha256: sha256(Buffer.from(rawHtml, "utf8")),
    safeHtml: safeHtml(rawHtml, sourceUrl),
    contentText: htmlText(rawHtml),
    fields: fieldValuesFromTemplate($),
    links: extractLinks(linkHtml, sourceUrl),
    sourceUrl
  };
}

function parseZjuHomePage(html, sourceUrl) {
  const $ = cheerio.load(html);
  const columns = [];
  const columnIds = new Set();
  const addColumn = (id, title) => {
    if (id === undefined || id === null || columnIds.has(String(id))) return;
    columnIds.add(String(id));
    columns.push({ id: String(id), title: normalizeWhitespace(title) });
  };
  $("#tab_nav li[col]").each((_, element) => {
    const id = $(element).attr("col");
    const title = normalizeWhitespace($(element).find("a").first().text());
    addColumn(id, title);
  });
  $(".person-list li[onclick]").each((_, element) => {
    const onclick = $(element).attr("onclick") || "";
    const match = onclick.match(/columnData\s*\(\s*this\s*,\s*(-?\d+)\s*\)/);
    if (match) addColumn(match[1], $(element).text());
  });

  const pageUidMatch = html.match(/var\s+pageUid\s*=\s*['"]([^'"]+)['"]/);
  const apiColumnMatch = html.match(/var\s+apiColumn\s*=\s*['"]([^'"]+)['"]/);
  const staticSections = [];
  $("h3.column_name").each((index, element) => {
    const title = normalizeWhitespace($(element).clone().children().remove().end().text());
    const content = $(element).next(".column_name_content").html() || "";
    staticSections.push(makeSection({
      id: `static-${index + 1}`,
      title,
      rawHtml: content,
      sourceUrl
    }));
  });

  return {
    pageUid: pageUidMatch ? pageUidMatch[1] : null,
    apiColumn: apiColumnMatch ? apiColumnMatch[1].replace(/&amp;/g, "&") : null,
    columns,
    columnMarkupCount: columnIds.size,
    staticSections,
    homepageOverview: makeHomepageOverview($, sourceUrl)
  };
}

function parseZjuColumnResponse(responseText, context) {
  const jsonStart = responseText.indexOf('{"code"');
  if (jsonStart < 0) throw new Error(`ZJU column ${context.id} did not return a JSON payload`);
  const payload = JSON.parse(responseText.slice(jsonStart));
  if (payload.code !== 200 || !payload.data) {
    throw new Error(`ZJU column ${context.id} returned code ${payload.code}`);
  }
  const section = makeSection({
    id: context.id,
    title: context.title,
    rawHtml: payload.data.content || "",
    sourceUrl: context.sourceUrl,
    modifiedAt: payload.data.gmt_modified || null
  });
  section.apiMetadata = {
    recordId: payload.data.id ? String(payload.data.id) : null,
    createdAt: payload.data.gmt_create || null
  };
  return section;
}

function probableHeading($, element) {
  const tagName = (element.tagName || "").toLowerCase();
  const text = normalizeWhitespace($(element).text());
  const cleanText = text.replace(/[：:]$/, "").trim();
  
  if (!cleanText || cleanText.length > 50) return null;

  // 1. Standard HTML headings
  if (/^h[1-6]$/.test(tagName)) return cleanText;

  // 2. Bold elements spanning the text
  const hasStrong = $(element).find("strong,b").length > 0;
  if (hasStrong) return cleanText;

  // 3. Heuristic pseudo-headings: Ends with a colon OR matches known keywords
  const endsWithColon = /[：:]$/.test(text);
  const isSemanticKeyword = /^(?:主要)?(?:科研)?(?:项目|论著|论文|专利|课题|获奖|成就|经历|概况|简介|教学|承担|情况|方向|社会兼职)/.test(cleanText);

  // If it's a short paragraph that ends with a colon or is just a known keyword phrase
  if (endsWithColon || isSemanticKeyword) {
    // Only accept if it's reasonably short (e.g., < 30 chars for pseudo-headings)
    if (cleanText.length <= 30) {
      return cleanText;
    }
  }

  return null;
}

function parseFzuProfilePage(html, sourceUrl) {
  const $ = cheerio.load(html);
  let content = $(".v_news_content").first();
  if (!content.length) content = $(".entry-content, article").first();
  if (!content.length) throw new Error(`No profile article found at ${sourceUrl}`);

  const mediaReferences = [];
  content.find("img[src]").each((index, element) => {
    try {
      const url = resolveSafeUrl($(element).attr("src"), sourceUrl);
      if (!url || !["http:", "https:"].includes(url.protocol)) return;
      mediaReferences.push({
        url: url.href,
        alt: normalizeWhitespace($(element).attr("alt") || ""),
        width: Number.parseInt($(element).attr("width"), 10) || null,
        height: Number.parseInt($(element).attr("height"), 10) || null,
        profilePhotoCandidate: index === 0
      });
    } catch (_) {
      // Raw HTML retains malformed image references.
    }
  });
  const attachmentReferences = [];
  content.find("a[href]").each((_, element) => {
    try {
      const url = resolveSafeUrl($(element).attr("href"), sourceUrl);
      if (!url || !["http:", "https:"].includes(url.protocol)) return;
      const isSameOrigin = url.origin === new URL(sourceUrl).origin;
      const looksLikeAttachment = /\.(?:pdf|docx?|xlsx?|pptx?|zip|rar)(?:$|[?#])/i.test(url.href)
        || /(?:cmd=download|filebrowser|attachment)/i.test(url.href);
      if (isSameOrigin && looksLikeAttachment) {
        attachmentReferences.push({
          url: url.href,
          label: normalizeWhitespace($(element).text()),
          resourceType: "attachment"
        });
      }
    } catch (_) {
      // Raw HTML retains malformed attachment references.
    }
  });

  let nodesToIterate = content.children();
  // Unwrap single block containers to process actual paragraphs
  while (nodesToIterate.length === 1 && ["div", "span", "article", "section"].includes((nodesToIterate[0].tagName || "").toLowerCase())) {
    const child = nodesToIterate.first();
    if (child.children().length > 0) {
      nodesToIterate = child.children();
    } else {
      break;
    }
  }

  const sections = [];
  let current = { title: "正文", nodes: [] };
  nodesToIterate.each((_, element) => {
    const heading = probableHeading($, element);
    if (heading) {
      if (current.nodes.length) {
        sections.push(makeSection({
          id: `article-${sections.length + 1}`,
          title: current.title,
          rawHtml: current.nodes.join(""),
          sourceUrl
        }));
      }
      current = { title: heading, nodes: [] };
    } else {
      current.nodes.push($.html(element));
    }
  });
  if (current.nodes.length) {
    sections.push(makeSection({
      id: `article-${sections.length + 1}`,
      title: current.title,
      rawHtml: current.nodes.join(""),
      sourceUrl
    }));
  }

  const rawHtml = content.html() || "";
  return {
    title: normalizeWhitespace($("title").first().text()),
    rawHtml,
    rawHtmlSha256: sha256(Buffer.from(rawHtml, "utf8")),
    safeHtml: safeHtml(rawHtml, sourceUrl),
    contentText: htmlText(rawHtml),
    links: extractLinks(rawHtml, sourceUrl),
    mediaUrls: unique(mediaReferences.map((reference) => reference.url)),
    mediaReferences,
    attachmentReferences,
    sections
  };
}

module.exports = {
  classifySection,
  extractLinks,
  hasUnsafeUrlAttributes,
  htmlText,
  isSafeUrl,
  normalizeTeacherSnapshotSafety,
  parseFzuProfilePage,
  parseZjuColumnResponse,
  parseZjuHomePage,
  safeHtml
};
