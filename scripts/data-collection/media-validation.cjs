const fs = require("fs");
const path = require("path");

const { sha256 } = require("./utils.cjs");

function startsWith(buffer, signature) {
  return buffer.length >= signature.length && buffer.subarray(0, signature.length).equals(signature);
}

function detectFileSignature(buffer) {
  if (startsWith(buffer, Buffer.from("89504e470d0a1a0a", "hex"))) {
    return { mimeType: "image/png", extension: "png" };
  }
  if (startsWith(buffer, Buffer.from("ffd8ff", "hex"))) {
    return { mimeType: "image/jpeg", extension: "jpeg" };
  }
  if (startsWith(buffer, Buffer.from("GIF87a", "ascii")) || startsWith(buffer, Buffer.from("GIF89a", "ascii"))) {
    return { mimeType: "image/gif", extension: "gif" };
  }
  if (buffer.length >= 12
    && buffer.subarray(0, 4).toString("ascii") === "RIFF"
    && buffer.subarray(8, 12).toString("ascii") === "WEBP") {
    return { mimeType: "image/webp", extension: "webp" };
  }
  if (startsWith(buffer, Buffer.from("%PDF-", "ascii"))) {
    return { mimeType: "application/pdf", extension: "pdf" };
  }
  if (startsWith(buffer, Buffer.from("504b0304", "hex"))) {
    return { mimeType: "application/zip", extension: "zip" };
  }
  if (startsWith(buffer, Buffer.from("d0cf11e0a1b11ae1", "hex"))) {
    return { mimeType: "application/x-ole-storage", extension: "ole" };
  }
  if (startsWith(buffer, Buffer.from("526172211a07", "hex"))) {
    return { mimeType: "application/vnd.rar", extension: "rar" };
  }
  return null;
}

function contentTypeMatches(advertisedContentType, detectedContentType) {
  const advertised = String(advertisedContentType || "").split(";")[0].trim().toLowerCase();
  if (advertised === detectedContentType) return true;
  return detectedContentType === "image/jpeg" && ["image/jpg", "image/pjpeg"].includes(advertised);
}

function validateLocalResource(item, outputRoot, kind) {
  if (!item || item.status !== "downloaded" || !item.localPath) {
    return { checked: false, valid: false, reason: "not-downloaded" };
  }
  const base = path.resolve(outputRoot);
  const absolutePath = path.resolve(outputRoot, ...item.localPath.split("/"));
  if (absolutePath !== base && !absolutePath.startsWith(`${base}${path.sep}`)) {
    return { checked: true, valid: false, reason: "path-outside-output-root" };
  }
  if (!fs.existsSync(absolutePath)) {
    return { checked: true, valid: false, reason: "missing-file" };
  }
  const buffer = fs.readFileSync(absolutePath);
  const detected = detectFileSignature(buffer);
  const signatureValid = Boolean(detected)
    && (kind === "image" ? detected.mimeType.startsWith("image/") : !detected.mimeType.startsWith("image/"));
  const digest = sha256(buffer);
  const bytesMatch = item.bytes === undefined || item.bytes === null || item.bytes === buffer.length;
  const sha256Match = !item.sha256 || item.sha256 === digest;
  return {
    checked: true,
    valid: signatureValid && bytesMatch && sha256Match,
    bytes: buffer.length,
    bytesMatch,
    sha256: digest,
    sha256Match,
    detectedContentType: detected ? detected.mimeType : null,
    detectedExtension: detected ? detected.extension : null,
    signatureValid,
    advertisedContentType: item.contentType || null,
    advertisedContentTypeMatchesSignature: detected
      ? contentTypeMatches(item.contentType, detected.mimeType)
      : false
  };
}

module.exports = { contentTypeMatches, detectFileSignature, validateLocalResource };
