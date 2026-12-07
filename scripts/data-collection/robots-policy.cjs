const path = require("path");
const robotsParser = require("robots-parser");

const { readJson, sha256, writeJson } = require("./utils.cjs");

class RobotsPolicy {
  constructor(options) {
    this.client = options.client;
    this.outputRoot = options.outputRoot;
    this.userAgent = options.userAgent || "KZDataCollector";
    this.cache = new Map();
  }

  cachePath(origin) {
    const host = new URL(origin).host.replace(/[^a-z0-9.-]/gi, "_");
    return path.join(this.outputRoot, "web-snapshots", "robots", `${host}.json`);
  }

  async load(url) {
    const origin = new URL(url).origin;
    if (this.cache.has(origin)) return this.cache.get(origin);
    const cachePath = this.cachePath(origin);
    let snapshot = null;
    try {
      snapshot = readJson(cachePath);
      if (snapshot.status >= 500) snapshot = null;
    } catch (_) {
      snapshot = null;
    }
    if (!snapshot) {
      const robotsUrl = `${origin}/robots.txt`;
      const response = await this.client.get(robotsUrl, { accept: "text/plain,*/*;q=0.1" });
      const body = await response.buffer();
      snapshot = {
        url: robotsUrl,
        status: response.status,
        retrievedAt: new Date().toISOString(),
        sha256: sha256(body),
        body: body.toString("utf8")
      };
      if (snapshot.status < 500) writeJson(cachePath, snapshot);
    }
    const policy = snapshot.status >= 200 && snapshot.status < 300
      ? robotsParser(snapshot.url, snapshot.body)
      : null;
    const result = { snapshot, policy };
    this.cache.set(origin, result);
    return result;
  }

  async isAllowed(url) {
    const { policy } = await this.load(url);
    return policy ? policy.isAllowed(url, this.userAgent) !== false : true;
  }
}

module.exports = { RobotsPolicy };
