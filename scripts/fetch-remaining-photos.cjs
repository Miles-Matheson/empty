const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
const cheerio = require("cheerio");
const fetch = require("node-fetch");

const { detectFileSignature } = require("./data-collection/media-validation.cjs");
const { ensureDirectory, sha256 } = require("./data-collection/utils.cjs");

const ROOT = path.resolve(__dirname, "..");
const COLLECTED_DIR = path.join(ROOT, "data", "collected");
const REPORT_FILE = path.join(COLLECTED_DIR, "photo-fetch-report.json");

const permissiveHttpsAgent = new https.Agent({ rejectUnauthorized: false, keepAlive: true });
const standardHttpAgent = new http.Agent({ keepAlive: true });

const UNI_SLUG = {
  "福州大学": "fzu",
  "浙江大学": "zju",
  "厦门大学": "xmu",
  "福建农林大学": "fafu",
  "华侨大学": "hqu",
  "中国科学院福建物质结构研究所": "fjirsm",
  "同济大学": "tongji",
  "江南大学": "jiangnan",
  "清华大学": "thu",
  "上海交通大学": "sjtu",
  "中山大学": "sysu",
  "华南理工大学": "scut"
};

const TARGET_OFFICIAL_URLS = {
  "teacher-real-thu-luojianbin": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH9l5DLFDJMSa7gYbaNuomgHqcQ3XC6ZQmGeVWOc6nfEHAk67SIhfb27789U3liWQfosTaJQQZF2LexZe7EBzIBSpPmBNMSGipJHLtGf2s0zCJTjLwLbJ-FVeE44SKMmy20szvY",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFr3Ip6XjeUym8RiCXR4jhgykEhg2UP9R05kKUbPzqCquOfyLQtfxuVKGgRphQtQzaQmc_oEJYML3J2C2jYtc5YHylVsZEE2GwKLDcpsarCMQ_o938iM9PqAF2jZQVGMwi4Jv8geZIo_t-luibXHwxUr47M-snXZQJYtHFdlxEKQUb3NEfukKIGetW9owO2vc4="
  ],
  "teacher-real-sjtu-dinghan": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG6a3UoXTZ1cNiph1MTstdM6n56dpBAD3VLiw8_63ChPGpQMIxicGvjyCJ4GqY2CPXFqDo6VITI6EVa8AAwyd5KLykTQ47JRZgbjBbvyXxVnN5x83B5e6Em-SovvfMCmBqYuT3UvvSEZShEyjTmijJn5-_k3om02wyOuQ==",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFykS-xHZwI3aB3DgfpyUL6K9hbb58ULFP8Fw6K3PgW5C1uqs4Klv-xsA3bb9CHKAD8TkzHgwkGN1aUVfPGyQGu2VeVVlF-uYXZB1mJsdb3lx_CRz4CLDXw679u0evEzAn7_gbjQQrwIYUKPaJ4",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG01a6Fl6ZTlh2ovbUGAIwC-o5R7WHY-NISva2B1GTsJFvoEOaKrIGhOqryyZqGBRx2REmYa_vg-f6el_09v4j-okHlW05eUIJSFDZDeoeTs0mjenGorSzSdCmH6c-x59WsDTnkKQ=="
  ],
  "teacher-real-xmu-renbin": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEup69WaXEnYHZuR9efDzj4JSz6gHJkhvxuWo9GtJLHhy5KOX0Z7oQLYp3PFKFj4gHGmavJ7Rk5-xa8vT1mRgnRmE_i8ItuMzXUroBYNwW0bA4omKGAUQxNRqc5IRLfOg==",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHcxjoi7n8tHmssBqnLLkFHucQlhLCm2zBUJUrBevRurYVXIeCsP3_94POGGRHg3uXDfWsg9SfGFSwBvhInzn-8Euq9xwI0MCO2NLVV3N1AGnWqV4-X-Jzu919RhQdrv_PlDQ=="
  ],
  "teacher-real-jn-chenwei": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFFE8Y84TlV6T0qmJmk54yZERAGSTWaWDCiTnKBpYKoLiD6dErydbEUUPZDeE6HRNr-PuDMo9RcQlYe7--Gz6xOP3Zk3WSP0EB7THXsnZkKO9gA1XI0S_ZOaHjiOpU9VUh2su_HLGgiexo=",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGVti1Vp8jbqhErLp8ljoYRdM6WdKhjbvoRc55WIbsL3mG2LFdZJrvh1Ep1rWIOrIRfEIwE3mLM5R05uvBhPpiKeUI5Bd_3tlD5JZAvO6ISu8v5e4MNppdY6dFPnZBa_SqMIxisX4DjrXDJpECxRlFYa78cdj-KuXwXOBLLB28w5bFlbOdgmg==",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFMb1FDrCMuVNHs7P6xGylAQLVPHVaF08hQvcH-nljQ1R-AXwQNQLUxTz1zjkBhUswwwBuhC5d3lg2wlGkHSfEzg8fvYX7w5-otzGJFgVKoALqsm4xU9iS72yqDuZ4HqJfCMowe"
  ],
  "teacher-real-scut-huangfei": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGTJRYwqDeTa-0zOLMg47OULePHLM6bIUp5G8BxJCAfp07JMo2mSeTz8p2WSEMq9s5X3I2JZeDsyrvFbn99H6hYxo0UBVMNWl6RgYTZTBCCJfTEB9c8mIii4aXZ4_3NRJgPGOEz4w=="
  ],
  "teacher-real-sysu-hejianguo": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGIHOa7SJVxGqumyx-3N89RPZ-aiXisYa4n9GSOaWDC_CpFgdriVgmsbHdHOaXbi52mfjSfZX-GC7SKQbVb1o2hTyrgg9WW2mtaW-OkABJbq6GeCmo-latSJgE=",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF2bfLa6CX66I0XkcWu-jGtfrEdiQWflgUzc2oAxe-2qoQVKP8b8paarV2ZRd31lhs01uw_7aCbeRmHdWvttJ8NiRjVpkonqfZlscsBqMtVkMDLmYF6xnViIRGX",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHlP_ZCxSU0BA0SH2BaPgm_7F_77eS3ibSk-r1wUx2SjgfD51RqC6_7ye5H_RbWctXvGr0KmszRogW9j5pucoWY65VXp0gfU4KvCYdUz5NS6QdxfTSkIl9zbqMbDn85TbY="
  ],
  "teacher-real-tongji-sunlimin": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGnU1MPoBSpX1-QDoNh5HuNvXHwCKq72-djyvMABRJHr-EiXszpdVG9oIZOI9eFmxHAxERTsTS50oWbwbKU-omTDgRWwuP5n8_r5KW0liEFpNrFRvVV6pPTA2KsKCfgw1UwooDM_8jdi-6ZAFKSnpZ461CkTLM=",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEWQfq-C95-c6vco71yR2F5rGdH68_UEYflPRWUVZduVxfXBI39chhyWMdVgKKSq4U5RKQSfx3A-wB4gWoXE6Crhj7H6uMy3Ir1zhCAAAVrF0Z_1AYX-_1gfZanC6XI_kl0EULrskw4KQz5Qw=="
  ],
  "teacher-real-jn-jiangbo": [
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGVrtPhEZkuBRFAaC1-1dkQNKrcI8fgTQHI9iIaSH9FOp1P8d9JyFI1eVPD3LwEk3lcS7-9MFWC0n4MUjRWlv2RoHCY8qtoSgBgd1YeAFCqXTVybxYyCLInfCpGF0kzo3wQ3tO8IA==",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFssxj8LyEUq1sAaJa4drgepZH8BjsFGCupazzstImdx6pqVkoaPryeImhlAKzX8KKgJzkzDnm_8Er5gtdMGj8urVw_RZwYJ1JWsRJCc4tZroHCP6at-XqSyOV5n59R1iHrDWGewOOvtLc="
  ]
};

const BAD_IMG_PATTERN = /logo|banner|header|footer|icon|qrcode|getqrcode|qr[_-]?code|wechat|weixin|weibo|beian|police|gov\.cn|badge|arrow|btn|button|bg[_.-]|background|default[_-]?avatar|nophoto|no[_-]?pic|blank|spacer|spinner|loading|template\d+|00c06cd7a6c4|\.svg($|\?)/i;

function getImageDimensions(buffer, ext) {
  try {
    if (ext === "png" && buffer.length >= 24) {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }
    if (ext === "gif" && buffer.length >= 10) {
      return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
    }
    if (ext === "webp" && buffer.length >= 30) {
      const chunk = buffer.subarray(12, 16).toString("ascii");
      if (chunk === "VP8 ") return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
      if (chunk === "VP8L") {
        const b0 = buffer[21], b1 = buffer[22], b2 = buffer[23], b3 = buffer[24];
        return { width: 1 + (((b1 & 0x3f) << 8) | b0), height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)) };
      }
      if (chunk === "VP8X") return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    }
    if (ext === "jpeg") {
      let i = 2;
      while (i + 9 < buffer.length) {
        if (buffer[i] !== 0xff) { i += 1; continue; }
        const marker = buffer[i + 1];
        if (marker === 0xff) { i += 1; continue; }
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) { i += 2; continue; }
        const segLen = buffer.readUInt16BE(i + 2);
        if (segLen < 2) break;
        const isSof = (marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf);
        if (isSof && i + 8 < buffer.length) return { height: buffer.readUInt16BE(i + 5), width: buffer.readUInt16BE(i + 7) };
        i += 2 + segLen;
      }
    }
  } catch (_) {}
  return null;
}

async function httpGet(url, referer = "", timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const parsed = new URL(url);
    return await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      agent: parsed.protocol === "https:" ? permissiveHttpsAgent : standardHttpAgent,
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        ...(referer ? { Referer: referer } : {})
      }
    });
  } finally {
    clearTimeout(timer);
  }
}

async function downloadPortrait(imgUrl, referer, uniSlug) {
  try {
    const res = await httpGet(imgUrl, referer, 10000);
    if (!res.ok) return null;
    const buf = await res.buffer();
    if (!buf || buf.length < 2200 || buf.length > 10 * 1024 * 1024) return null;
    // Reject known Jiangnan QR/emblem hash
    const digest = sha256(buf);
    if (digest === "00c06cd7a6c4fdc8e804dec88c4fbd355f6462fbe4c3486983938d6a9ef55a9e") return null;

    const sig = detectFileSignature(buf);
    if (!sig || !sig.mimeType.startsWith("image/")) return null;
    const dim = getImageDimensions(buf, sig.extension);
    if (!dim || dim.width < 90 || dim.height < 100) return null;
    const ratio = dim.width / dim.height;
    if (ratio < 0.48 || ratio > 1.15) return null;

    const relPath = path.posix.join("media", uniSlug, `${digest}.${sig.extension}`);
    const absPath = path.join(COLLECTED_DIR, ...relPath.split("/"));
    ensureDirectory(path.dirname(absPath));
    if (!fs.existsSync(absPath)) fs.writeFileSync(absPath, buf);
    return {
      url: imgUrl,
      localPath: relPath,
      bytes: buf.length,
      sha256: digest,
      contentType: sig.mimeType,
      detectedContentType: sig.mimeType,
      dimensions: dim
    };
  } catch (_) {
    return null;
  }
}

async function fetchFromOfficialPage(pageUrl, teacherName, uniSlug) {
  try {
    const res = await httpGet(pageUrl, "", 10000);
    if (!res.ok) return null;
    const buf = await res.buffer();
    let html = buf.toString("utf8");
    if (/charset=["']?(gbk|gb2312|gb18030)/i.test(html.slice(0, 1200))) {
      try { html = new TextDecoder("gb18030").decode(buf); } catch (_) {}
    }
    const finalUrl = res.url || pageUrl;
    const $ = cheerio.load(html);
    const cands = [];
    $("img").each((idx, el) => {
      const rawSrc = $(el).attr("src") || $(el).attr("data-src") || $(el).attr("orisrc");
      if (!rawSrc || rawSrc.startsWith("data:")) return;
      let abs;
      try { abs = new URL(rawSrc.trim(), finalUrl).href; } catch (_) { return; }
      const alt = ($(el).attr("alt") || "") + " " + ($(el).attr("title") || "");
      const cls = ($(el).attr("class") || "") + " " + ($(el).parent().attr("class") || "");
      if (BAD_IMG_PATTERN.test(abs) || /二维码|logo|公众号|微信/i.test(alt + " " + cls)) return;
      let score = 10 - Math.min(idx, 10);
      if (alt.includes(teacherName)) score += 50;
      const near = $(el).parent().parent().text().slice(0, 200);
      if (near.includes(teacherName)) score += 25;
      if (/__local|_upload|attachments|upload|userfiles|virtual_attach|photo|avatar|pic|head/i.test(abs + " " + cls)) score += 20;
      cands.push({ url: abs, score });
    });
    cands.sort((a, b) => b.score - a.score);
    for (const c of cands.slice(0, 5)) {
      const dl = await downloadPortrait(c.url, finalUrl, uniSlug);
      if (dl) return { ...dl, sourcePageUrl: finalUrl, method: "official-profile" };
    }
  } catch (_) {}
  return null;
}

async function main() {
  global.window = {};
  eval(fs.readFileSync(path.join(ROOT, "assets/js/collected-data.js"), "utf8"));
  const col = global.window.KZ_COLLECTED_DATA;
  const report = JSON.parse(fs.readFileSync(REPORT_FILE, "utf8"));
  const items = report.items || {};

  let added = 0;
  for (const [tid, urls] of Object.entries(TARGET_OFFICIAL_URLS)) {
    if (items[tid]) continue;
    const t = col.teachers.find((x) => x.id === tid);
    if (!t) continue;
    const slug = UNI_SLUG[t.collectionUniversity] || "other";
    for (const u of urls) {
      const hit = await fetchFromOfficialPage(u, t.name, slug);
      if (hit) {
        items[tid] = { teacherId: tid, name: t.name, university: t.collectionUniversity, ...hit };
        added += 1;
        console.log(`  [+OFFICIAL OK] ${t.name} (${t.collectionUniversity}) -> ${hit.localPath} (${hit.dimensions.width}x${hit.dimensions.height}) from ${hit.sourcePageUrl}`);
        break;
      }
    }
  }

  report.updatedAt = new Date().toISOString();
  report.summary.totalApprovedNew = Object.keys(items).length;
  report.items = items;
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2));
  console.log(`Added ${added} flagship portraits. Total new verified portraits: ${Object.keys(items).length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
