const path = require("path");

const { responseSnapshot } = require("./profile-collector.cjs");
const { extractLinks, htmlText, safeHtml } = require("./web-parsers.cjs");
const { normalizeWhitespace, readJson, unique, writeJson } = require("./utils.cjs");

const SOURCE_PATH_PATTERN = /^\/achievementDetail\/detail\/(\d+)$/;
const RESTRICTED_CODES = new Set([401, 403, 60001, 70001]);
const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

function achievementSnapshotPath(outputRoot, achievementId) {
  return path.join(outputRoot, "web-snapshots", "achievements", `${achievementId}.json`);
}

function externalIdFromSourceUrl(sourceUrl) {
  const parsed = new URL(sourceUrl);
  const match = parsed.pathname.match(SOURCE_PATH_PATTERN);
  if (parsed.protocol !== "https:"
    || parsed.hostname !== "www.tech110.net"
    || parsed.search !== "?tenantid=1"
    || !match) {
    throw new Error(`Unsupported achievement source URL: ${sourceUrl}`);
  }
  return match[1];
}

function achievementApiUrl(sourceUrl) {
  const parsed = new URL(sourceUrl);
  parsed.pathname = `/prod-api/system/kjcg/${externalIdFromSourceUrl(sourceUrl)}`;
  parsed.search = "";
  parsed.hash = "";
  return parsed.href;
}

function directSafeLink(value, baseUrl) {
  try {
    const url = new URL(value, baseUrl);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : null;
  } catch (_) {
    return null;
  }
}

function normalizeApiValue(value, context) {
  if (Array.isArray(value)) return value.map((item) => normalizeApiValue(item, context));
  if (value && typeof value === "object") {
    return Object.entries(value).reduce((result, [key, child]) => {
      result[key] = normalizeApiValue(child, context);
      return result;
    }, {});
  }
  if (typeof value !== "string") {
    if (value !== null && value !== undefined) context.text.push(String(value));
    return value;
  }

  const hasMarkup = /<[a-z][\s\S]*>/i.test(value);
  if (hasMarkup) {
    const sanitized = safeHtml(value);
    const contentText = htmlText(value);
    const links = extractLinks(value, context.baseUrl);
    context.text.push(contentText);
    context.links.push(...links);
    context.safeHtml.push(sanitized);
    return { safeHtml: sanitized, contentText, links };
  }

  const normalized = normalizeWhitespace(value);
  context.text.push(normalized);
  if (/^(?:https?:\/\/|mailto:|tel:)/i.test(normalized)) {
    const link = directSafeLink(normalized, context.baseUrl);
    if (link) context.links.push(link);
  }
  return normalized;
}

function classifyApiCode(code, message) {
  const numericCode = Number(code);
  if (RESTRICTED_CODES.has(numericCode) || /无权|未授权|无法访问|禁止访问|登录/.test(message || "")) {
    return "restricted";
  }
  return "unavailable";
}

function hasValidAchievementSnapshotState(snapshot) {
  if (!snapshot || !["available", "restricted", "unavailable"].includes(snapshot.status)) return false;
  if (snapshot.status === "available") {
    return snapshot.complete === true && snapshot.officialDetail !== null && snapshot.officialDetail !== undefined;
  }
  return snapshot.complete === false && snapshot.officialDetail === null;
}

function parseAchievementApiResponse(body, options) {
  let payload;
  try {
    payload = JSON.parse(body);
  } catch (error) {
    throw new Error(`Achievement API returned invalid JSON: ${error.message}`);
  }
  const code = payload && payload.code;
  const message = payload && (payload.msg || payload.message) || "";
  if (Number(code) !== 200 || !payload.data || typeof payload.data !== "object") {
    return {
      status: classifyApiCode(code, message),
      complete: false,
      code,
      message,
      officialDetail: null
    };
  }

  const context = { baseUrl: options.sourceUrl, links: [], text: [], safeHtml: [] };
  const fields = normalizeApiValue(payload.data, context);
  return {
    status: "available",
    complete: true,
    code,
    message,
    officialDetail: {
      sourceUrl: options.sourceUrl,
      apiUrl: options.apiUrl,
      title: typeof fields.title === "string" ? fields.title : null,
      fields,
      safeHtml: context.safeHtml.filter(Boolean).join("\n"),
      contentText: context.text.filter(Boolean).join("\n"),
      links: unique(context.links)
    }
  };
}

function parseAchievementSnapshotApi(snapshot) {
  if (!snapshot || !snapshot.api || typeof snapshot.api.body !== "string") {
    throw new Error("Achievement snapshot is missing its API response body");
  }
  if (snapshot.api.status < 200 || snapshot.api.status >= 300) {
    return {
      status: [401, 403].includes(snapshot.api.status) ? "restricted" : "unavailable",
      complete: false,
      code: snapshot.api.status,
      message: `HTTP ${snapshot.api.status}`,
      officialDetail: null
    };
  }
  return parseAchievementApiResponse(snapshot.api.body, {
    sourceUrl: snapshot.sourceUrl,
    apiUrl: snapshot.apiUrl
  });
}

function withoutSensitiveHeaders(snapshot) {
  const headers = Object.entries(snapshot.headers || {}).reduce((result, [key, value]) => {
    if (!["authorization", "proxy-authorization", "set-cookie", "cookie"].includes(key.toLowerCase())) {
      result[key] = value;
    }
    return result;
  }, {});
  return { ...snapshot, headers };
}

function assertCredentialNotReflected(snapshot, bearerToken) {
  if (bearerToken && JSON.stringify(snapshot).includes(bearerToken)) {
    throw new Error("Achievement API response reflected a credential; snapshot was not written");
  }
}

function readCache(outputRoot, achievement, refresh) {
  if (refresh) return null;
  try {
    const cached = readJson(achievementSnapshotPath(outputRoot, achievement.id));
    return cached.collectionComplete === true && cached.sourceUrl === achievement.sourceUrls[0]
      ? cached
      : null;
  } catch (_) {
    return null;
  }
}

async function assertRobotsAllowed(robotsPolicy, url, label) {
  if (robotsPolicy && !(await robotsPolicy.isAllowed(url))) {
    throw new Error(`${label} blocked by robots: ${url}`);
  }
}

function achievementRequestOptions(robotsPolicy, options = {}) {
  return {
    ...options,
    redirectValidator({ toUrl }) {
      return toUrl.protocol === "https:" && toUrl.origin === "https://www.tech110.net";
    },
    async onRedirect({ toUrl }) {
      if (robotsPolicy && !(await robotsPolicy.isAllowed(toUrl.href))) {
        throw new Error(`Achievement redirect blocked by robots: ${toUrl.href}`);
      }
    }
  };
}

async function collectAchievementDetail(achievement, options) {
  const cached = readCache(options.outputRoot, achievement, options.refresh === true);
  if (cached) return cached;

  const sourceUrl = achievement.sourceUrls && achievement.sourceUrls[0];
  if (!sourceUrl) throw new Error(`Achievement ${achievement.id} has no source URL`);
  const externalId = externalIdFromSourceUrl(sourceUrl);
  const apiUrl = achievementApiUrl(sourceUrl);
  await assertRobotsAllowed(options.robotsPolicy, sourceUrl, "Achievement page");
  const pageResponse = await options.client.get(
    sourceUrl,
    achievementRequestOptions(options.robotsPolicy)
  );
  const page = withoutSensitiveHeaders(await responseSnapshot(pageResponse, sourceUrl));
  if (page.status < 200 || page.status >= 300) {
    throw new Error(`Achievement page returned HTTP ${page.status}: ${sourceUrl}`);
  }

  await assertRobotsAllowed(options.robotsPolicy, apiUrl, "Achievement API");
  const bearerToken = options.bearerToken || process.env.TECH110_BEARER_TOKEN;
  const headers = { tenantId: "1", referer: sourceUrl };
  if (bearerToken) headers.authorization = `Bearer ${bearerToken}`;
  const apiResponse = await options.client.get(apiUrl, achievementRequestOptions(options.robotsPolicy, {
    headers,
    accept: "application/json,text/plain,*/*"
  }));
  const api = withoutSensitiveHeaders(await responseSnapshot(apiResponse, apiUrl));
  assertCredentialNotReflected(api, bearerToken);
  let parsed;
  if (api.status < 200 || api.status >= 300) {
    parsed = {
      status: [401, 403].includes(api.status) ? "restricted" : "unavailable",
      complete: false,
      code: api.status,
      message: `HTTP ${api.status}`,
      officialDetail: null
    };
  } else {
    parsed = parseAchievementApiResponse(api.body, { sourceUrl, apiUrl });
  }

  const snapshot = {
    achievementId: achievement.id,
    sourceUrl,
    externalId,
    apiUrl,
    collectedAt: new Date().toISOString(),
    collectionComplete: true,
    status: parsed.status,
    complete: parsed.complete,
    code: parsed.code,
    message: parsed.message,
    page,
    api,
    officialDetail: parsed.officialDetail
  };
  writeJson(achievementSnapshotPath(options.outputRoot, achievement.id), snapshot);
  return snapshot;
}

module.exports = {
  achievementApiUrl,
  achievementSnapshotPath,
  collectAchievementDetail,
  externalIdFromSourceUrl,
  hasValidAchievementSnapshotState,
  parseAchievementApiResponse,
  parseAchievementSnapshotApi
};
