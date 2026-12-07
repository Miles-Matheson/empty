const fs = require("fs");
const path = require("path");
const { isDeepStrictEqual } = require("util");
const mime = require("mime-types");

const { contentTypeMatches, detectFileSignature } = require("./media-validation.cjs");
const {
  normalizeTeacherSnapshotSafety,
  parseFzuProfilePage,
  parseZjuColumnResponse,
  parseZjuHomePage
} = require("./web-parsers.cjs");
const { ensureDirectory, readJson, sha256, writeJson } = require("./utils.cjs");

const MAX_MEDIA_BYTES = 25 * 1024 * 1024;

function snapshotPath(outputRoot, teacherId) {
  return path.join(outputRoot, "web-snapshots", "teachers", `${teacherId}.json`);
}

function isCompleteZjuSnapshot(snapshot) {
  if (!snapshot || !snapshot.complete || !snapshot.home || typeof snapshot.home.body !== "string") return false;
  try {
    const parsedHome = parseZjuHomePage(snapshot.home.body, snapshot.sourceUrl);
    const expectedSections = parsedHome.columns.length + parsedHome.staticSections.length;
    if (expectedSections === 0 || (snapshot.sections || []).length !== expectedSections) return false;
    const capturedIds = (snapshot.enumeratedColumns || []).map((column) => String(column.id));
    const currentIds = parsedHome.columns.map((column) => String(column.id));
    return capturedIds.length === parsedHome.columnMarkupCount
      && capturedIds.join("\n") === currentIds.join("\n");
  } catch (_) {
    return false;
  }
}

function addZjuHomepageOverview(snapshot) {
  if (snapshot.homepageOverview) return snapshot;
  const parsedHome = parseZjuHomePage(snapshot.home.body, snapshot.sourceUrl);
  return {
    ...snapshot,
    homepageOverview: {
      ...parsedHome.homepageOverview,
      fetchedAt: snapshot.home.retrievedAt || snapshot.collectedAt
    }
  };
}

function readCompleteCache(outputRoot, teacherId, refresh, predicate = null) {
  if (refresh) return null;
  try {
    const cached = readJson(snapshotPath(outputRoot, teacherId));
    if (!cached.complete || (predicate && !predicate(cached))) return null;
    return cached;
  } catch (_) {
    return null;
  }
}

function migrateCompleteCache(outputRoot, teacherId, snapshot, persistedSnapshot = snapshot) {
  const migrated = normalizeTeacherSnapshotSafety(snapshot);
  if (!isDeepStrictEqual(persistedSnapshot, migrated)) {
    writeJson(snapshotPath(outputRoot, teacherId), migrated);
  }
  return migrated;
}

function headersObject(headers) {
  const result = {};
  if (headers && headers.forEach) headers.forEach((value, key) => { result[key] = value; });
  return result;
}

async function responseSnapshot(response, requestedUrl) {
  const body = await response.buffer();
  return {
    requestedUrl,
    finalUrl: response.url || requestedUrl,
    status: response.status,
    retrievedAt: new Date().toISOString(),
    headers: headersObject(response.headers),
    bytes: body.length,
    sha256: sha256(body),
    body: body.toString("utf8")
  };
}

function assertSuccessful(snapshot, label) {
  if (snapshot.status < 200 || snapshot.status >= 300) {
    throw new Error(`${label} returned HTTP ${snapshot.status}: ${snapshot.requestedUrl}`);
  }
}

function sessionCookie(response) {
  if (!response.headers || !response.headers.raw) return "";
  const cookies = response.headers.raw()["set-cookie"] || [];
  return cookies.map((cookie) => cookie.split(";")[0]).join("; ");
}

function officialSourceUrl(teacher, hostPattern) {
  const sourceUrl = teacher.sourceUrls.find((url) => {
    try {
      return hostPattern.test(new URL(url).host);
    } catch (_) {
      return false;
    }
  });
  if (!sourceUrl) throw new Error(`No official source URL found for ${teacher.id}`);
  return sourceUrl;
}

function zjuColumnUrl(homeUrl, apiColumn, columnId, pageUid) {
  const base = new URL(apiColumn, homeUrl).href;
  return `${base}&column_id=${encodeURIComponent(columnId)}&pageUid=${encodeURIComponent(pageUid)}&type=1`;
}

async function collectZjuTeacher(teacher, options) {
  const cached = readCompleteCache(options.outputRoot, teacher.id, options.refresh, isCompleteZjuSnapshot);
  if (cached) {
    const cacheWithOverview = addZjuHomepageOverview(cached);
    return migrateCompleteCache(options.outputRoot, teacher.id, cacheWithOverview, cached);
  }

  const sourceUrl = officialSourceUrl(teacher, /(^|\.)person\.zju\.edu\.cn$/i);
  if (options.robotsPolicy && !(await options.robotsPolicy.isAllowed(sourceUrl))) {
    throw new Error(`ZJU homepage blocked by robots: ${sourceUrl}`);
  }
  const homeResponse = await options.client.get(sourceUrl);
  const cookie = sessionCookie(homeResponse);
  const home = await responseSnapshot(homeResponse, sourceUrl);
  assertSuccessful(home, `ZJU homepage ${teacher.id}`);
  const parsedHome = parseZjuHomePage(home.body, sourceUrl);
  const columns = [];
  const sections = [...parsedHome.staticSections];

  if (parsedHome.columns.length) {
    if (!parsedHome.pageUid || !parsedHome.apiColumn) {
      throw new Error(`ZJU homepage ${teacher.id} exposes columns without API metadata`);
    }
    for (const column of parsedHome.columns) {
      const columnUrl = zjuColumnUrl(sourceUrl, parsedHome.apiColumn, column.id, parsedHome.pageUid);
      if (options.robotsPolicy && !(await options.robotsPolicy.isAllowed(columnUrl))) {
        throw new Error(`ZJU column blocked by robots: ${columnUrl}`);
      }
      const response = await options.client.get(columnUrl, {
        headers: cookie ? { cookie, referer: sourceUrl } : { referer: sourceUrl },
        accept: "application/json,text/plain,*/*"
      });
      const snapshot = await responseSnapshot(response, columnUrl);
      assertSuccessful(snapshot, `ZJU column ${teacher.id}/${column.id}`);
      columns.push({ id: column.id, title: column.title, response: snapshot });
      sections.push(parseZjuColumnResponse(snapshot.body, {
        id: column.id,
        title: column.title,
        sourceUrl: columnUrl
      }));
    }
  }
  if (sections.length === 0) {
    throw new Error(`ZJU homepage ${teacher.id} exposes no teacher sections`);
  }

  const snapshot = {
    teacherId: teacher.id,
    university: "浙江大学",
    sourceUrl,
    collectedAt: new Date().toISOString(),
    complete: true,
    home,
    pageUid: parsedHome.pageUid,
    columnMarkupCount: parsedHome.columnMarkupCount,
    enumeratedColumns: parsedHome.columns,
    homepageOverview: {
      ...parsedHome.homepageOverview,
      fetchedAt: home.retrievedAt
    },
    columns,
    sections,
    media: []
  };
  writeJson(snapshotPath(options.outputRoot, teacher.id), snapshot);
  return snapshot;
}

async function downloadFzuResource(reference, teacherId, options, resourceType = "image") {
  const allowed = await options.robotsPolicy.isAllowed(reference.url);
  if (!allowed) {
    return { ...reference, status: "blocked-by-robots", localPath: null };
  }
  const response = await options.client.get(reference.url, {
    accept: resourceType === "image"
      ? "image/*,application/octet-stream;q=0.8,*/*;q=0.1"
      : "application/pdf,application/octet-stream,application/msword,application/vnd.openxmlformats-officedocument.*;q=0.9,*/*;q=0.1"
  });
  if (response.status < 200 || response.status >= 300) {
    return { ...reference, status: `http-${response.status}`, localPath: null };
  }
  const contentLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_MEDIA_BYTES) {
    return { ...reference, status: "too-large", localPath: null, bytes: contentLength };
  }
  const buffer = await response.buffer();
  if (buffer.length > MAX_MEDIA_BYTES) {
    return { ...reference, status: "too-large", localPath: null, bytes: buffer.length };
  }
  const contentType = (response.headers.get("content-type") || "application/octet-stream").split(";")[0].trim();
  if (resourceType === "image" && !contentType.startsWith("image/")) {
    return { ...reference, status: "not-an-image", localPath: null, contentType, bytes: buffer.length };
  }
  if (resourceType === "attachment" && contentType === "text/html") {
    return { ...reference, status: "not-an-attachment", localPath: null, contentType, bytes: buffer.length };
  }
  const detected = detectFileSignature(buffer);
  const validSignature = detected
    && (resourceType === "image" ? detected.mimeType.startsWith("image/") : !detected.mimeType.startsWith("image/"));
  if (!validSignature) {
    return {
      ...reference,
      status: "invalid-file-signature",
      localPath: null,
      contentType,
      bytes: buffer.length
    };
  }
  const digest = sha256(buffer);
  const urlExtension = path.extname(new URL(reference.url).pathname).replace(/^\./, "");
  const extension = detected.extension || mime.extension(contentType) || urlExtension || "bin";
  const relativePath = path.posix.join(
    resourceType === "image" ? "media" : "attachments",
    "fzu",
    `${digest}.${extension}`
  );
  const absolutePath = path.join(options.outputRoot, ...relativePath.split("/"));
  ensureDirectory(path.dirname(absolutePath));
  if (!fs.existsSync(absolutePath)) fs.writeFileSync(absolutePath, buffer);
  return {
    ...reference,
    teacherId,
    status: "downloaded",
    localPath: relativePath,
    contentType,
    detectedContentType: detected.mimeType,
    signatureValid: true,
    advertisedContentTypeMatchesSignature: contentTypeMatches(contentType, detected.mimeType),
    bytes: buffer.length,
    sha256: digest
  };
}

async function collectFzuTeacher(teacher, options) {
  const cached = readCompleteCache(options.outputRoot, teacher.id, options.refresh);
  if (cached) return migrateCompleteCache(options.outputRoot, teacher.id, cached);

  const sourceUrl = officialSourceUrl(teacher, /(^|\.)(?:ccds|csip)\.fzu\.edu\.cn$/i);
  if (options.robotsPolicy && !(await options.robotsPolicy.isAllowed(sourceUrl))) {
    throw new Error(`FZU homepage blocked by robots: ${sourceUrl}`);
  }
  const response = await options.client.get(sourceUrl);
  const home = await responseSnapshot(response, sourceUrl);
  assertSuccessful(home, `FZU homepage ${teacher.id}`);
  const parsed = parseFzuProfilePage(home.body, sourceUrl);
  const media = [];
  for (const reference of parsed.mediaReferences) {
    media.push(await downloadFzuResource(reference, teacher.id, options, "image"));
  }
  const attachments = [];
  for (const reference of parsed.attachmentReferences) {
    attachments.push(await downloadFzuResource(reference, teacher.id, options, "attachment"));
  }

  const snapshot = {
    teacherId: teacher.id,
    university: "福州大学",
    sourceUrl,
    collectedAt: new Date().toISOString(),
    complete: true,
    home,
    sections: parsed.sections,
    pageContent: {
      title: parsed.title,
      rawHtml: parsed.rawHtml,
      rawHtmlSha256: parsed.rawHtmlSha256,
      safeHtml: parsed.safeHtml,
      contentText: parsed.contentText,
      links: parsed.links
    },
    media,
    attachments
  };
  writeJson(snapshotPath(options.outputRoot, teacher.id), snapshot);
  return snapshot;
}

module.exports = {
  collectFzuTeacher,
  collectZjuTeacher,
  addZjuHomepageOverview,
  isCompleteZjuSnapshot,
  responseSnapshot,
  sessionCookie,
  zjuColumnUrl
};
