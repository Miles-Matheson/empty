const fetch = require("node-fetch");
const AbortController = require("abort-controller");
const http = require("http");
const https = require("https");
const net = require("net");
const tls = require("tls");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createAbortController() {
  return new AbortController();
}

function createTrustedHttpsAgent(options = {}) {
  return new https.Agent({
    lookup: options.lookup,
    ca: tls.rootCertificates.concat(options.extraCaCertificates || [])
  });
}

function requestUrl(value, label) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch (_) {
    throw new Error(`${label} is not a valid URL: ${value}`);
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error(`${label} uses a disallowed protocol: ${parsed.protocol}`);
  }
  if (parsed.username || parsed.password) {
    throw new Error(`${label} must not contain URL credentials`);
  }
  return parsed;
}

function isLocalOrPrivateHostname(hostname) {
  const normalized = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (normalized === "localhost" || normalized.endsWith(".localhost")) return true;
  const family = net.isIP(normalized);
  if (family === 4) {
    const octets = normalized.split(".").map(Number);
    return octets[0] === 0
      || octets[0] === 10
      || octets[0] === 127
      || (octets[0] === 169 && octets[1] === 254)
      || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
      || (octets[0] === 192 && octets[1] === 168)
      || (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127)
      || octets[0] >= 224;
  }
  if (family === 6) {
    return normalized === "::1"
      || normalized === "::"
      || /^f[cd]/.test(normalized)
      || /^fe[89ab]/.test(normalized);
  }
  return false;
}

function withoutCrossOriginAuthorization(headers) {
  return Object.entries(headers).reduce((result, [key, value]) => {
    if (key.toLowerCase() !== "authorization") result[key] = value;
    return result;
  }, {});
}

function createResolverLookup(resolver) {
  return (hostname, options, callback) => {
    let lookupOptions = options;
    let done = callback;
    if (typeof lookupOptions === "function") {
      done = lookupOptions;
      lookupOptions = {};
    }
    resolver.resolve4(hostname, (error, addresses) => {
      if (error) return done(error);
      if (!addresses || addresses.length === 0) {
        const notFound = new Error(`No IPv4 address found for ${hostname}`);
        notFound.code = "ENOTFOUND";
        return done(notFound);
      }
      if (lookupOptions && lookupOptions.all) {
        return done(null, addresses.map((address) => ({ address, family: 4 })));
      }
      return done(null, addresses[0], 4);
    });
  };
}

const TRANSIENT_NETWORK_ERROR_CODES = new Set([
  "ABORT_ERR",
  "EAI_AGAIN",
  "ECONNABORTED",
  "ECONNREFUSED",
  "ECONNRESET",
  "EHOSTDOWN",
  "EHOSTUNREACH",
  "ENETDOWN",
  "ENETRESET",
  "ENETUNREACH",
  "EPIPE",
  "ESOCKETTIMEDOUT",
  "ETIMEOUT",
  "ETIMEDOUT",
  "ERR_SOCKET_CLOSED",
  "ERR_SOCKET_TIMEOUT",
  "ERR_STREAM_PREMATURE_CLOSE",
  "ERR_TLS_HANDSHAKE_TIMEOUT"
]);

function isTransientNetworkError(error) {
  if (!error) return false;
  if (error.name === "AbortError" || error.type === "aborted" || error.type === "request-timeout") {
    return true;
  }
  if (TRANSIENT_NETWORK_ERROR_CODES.has(error.code)) return true;
  return error.cause && error.cause !== error ? isTransientNetworkError(error.cause) : false;
}

function retryAfterMilliseconds(value, nowMs) {
  if (value === null || value === undefined) return null;
  const normalized = String(value).trim();
  if (!normalized) return null;
  if (/^\d+(?:\.\d+)?$/.test(normalized)) return Number(normalized) * 1000;
  const dateMs = Date.parse(normalized);
  return Number.isFinite(dateMs) ? Math.max(0, dateMs - nowMs) : null;
}

async function releaseResponseBody(response) {
  const body = response && response.body;
  if (!body) return;
  if (typeof body.destroy === "function") {
    body.destroy();
  } else if (typeof body.cancel === "function") {
    await body.cancel();
  }
}

async function runRetryCleanups(cleanups) {
  for (const cleanup of cleanups) await cleanup();
}

async function retryRequest(operation, options = {}) {
  const backoffs = options.backoffs || [2000, 4000, 8000];
  const wait = options.sleep || sleep;
  const now = options.now || Date.now;
  let response;
  for (let attempt = 0; attempt <= backoffs.length; attempt += 1) {
    const retryCleanups = [];
    const context = {
      registerCleanup(cleanup) {
        if (typeof cleanup !== "function") throw new TypeError("Retry cleanup must be a function");
        retryCleanups.push(cleanup);
      }
    };
    try {
      response = await operation(context);
    } catch (error) {
      if (!isTransientNetworkError(error) || attempt === backoffs.length) throw error;
      await runRetryCleanups(retryCleanups);
      await wait(backoffs[attempt]);
      continue;
    }
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt === backoffs.length) return response;
    const retryAfter = response.headers && response.headers.get
      ? retryAfterMilliseconds(response.headers.get("retry-after"), now())
      : null;
    await runRetryCleanups(retryCleanups);
    await releaseResponseBody(response);
    await wait(retryAfter === null ? backoffs[attempt] : retryAfter);
  }
  return response;
}

class RateLimitedHttpClient {
  constructor(options = {}) {
    this.minimumIntervalMs = options.minimumIntervalMs || 500;
    this.timeoutMs = options.timeoutMs || 30000;
    this.retryBackoffs = options.retryBackoffs;
    this.userAgent = options.userAgent || "KZDataCollector/1.0 (official-profile archival for a local research demo)";
    this.lookupByHost = options.lookupByHost || {};
    this.agentByHost = options.agentByHost || {};
    this.lookupAgents = new Map();
    this.lastRequestAtByHost = new Map();
  }

  hostOption(collection, hostname) {
    return collection instanceof Map ? collection.get(hostname) : collection[hostname];
  }

  agentForUrl(url) {
    const parsed = new URL(url);
    const configuredAgent = this.hostOption(this.agentByHost, parsed.hostname);
    if (configuredAgent) return configuredAgent;
    const lookup = this.hostOption(this.lookupByHost, parsed.hostname);
    if (!lookup) return undefined;
    const key = `${parsed.protocol}//${parsed.hostname}`;
    if (!this.lookupAgents.has(key)) {
      const Agent = parsed.protocol === "https:" ? https.Agent : http.Agent;
      this.lookupAgents.set(key, new Agent({ lookup }));
    }
    return this.lookupAgents.get(key);
  }

  async waitForHost(url) {
    const host = new URL(url).host;
    const previous = this.lastRequestAtByHost.get(host) || 0;
    const remaining = this.minimumIntervalMs - (Date.now() - previous);
    if (remaining > 0) await sleep(remaining);
    this.lastRequestAtByHost.set(host, Date.now());
  }

  async get(url, options = {}) {
    const initialUrl = requestUrl(url, "Request URL");
    const initialOrigin = initialUrl.origin;
    const maximumRedirects = options.maxRedirects === undefined ? 10 : options.maxRedirects;
    let currentUrl = initialUrl;
    let redirectCount = 0;
    let headers = {
      "user-agent": this.userAgent,
      accept: options.accept || "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      ...(options.headers || {})
    };

    while (true) {
      const response = await retryRequest(async ({ registerCleanup }) => {
        await this.waitForHost(currentUrl.href);
        const controller = createAbortController();
        registerCleanup(() => controller.abort());
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        try {
          const fetched = await fetch(currentUrl.href, {
            redirect: "manual",
            agent: (parsedUrl) => this.agentForUrl(parsedUrl.href || String(parsedUrl)),
            headers,
            signal: controller.signal
          });
          const body = await fetched.buffer();
          return new fetch.Response(body, {
            url: fetched.url,
            status: fetched.status,
            statusText: fetched.statusText,
            headers: fetched.headers,
            counter: redirectCount
          });
        } finally {
          clearTimeout(timer);
        }
      }, { backoffs: this.retryBackoffs });

      const location = response.headers.get("location");
      if (![301, 302, 303, 307, 308].includes(response.status) || !location) return response;
      if (redirectCount >= maximumRedirects) {
        throw new Error(`Redirect limit of ${maximumRedirects} exceeded at ${currentUrl.href}`);
      }
      const targetUrl = requestUrl(new URL(location, currentUrl).href, "Redirect target");
      const context = {
        fromUrl: currentUrl,
        toUrl: targetUrl,
        status: response.status,
        hop: redirectCount + 1
      };
      if (targetUrl.origin !== initialOrigin && isLocalOrPrivateHostname(targetUrl.hostname)) {
        throw new Error(`Redirect target uses a local/private origin: ${targetUrl.href}`);
      }
      const allowed = options.redirectValidator
        ? await options.redirectValidator(context)
        : targetUrl.origin === initialOrigin;
      if (allowed !== true) {
        throw new Error(`Redirect target origin is not allowed: ${targetUrl.href}`);
      }
      if (options.onRedirect && await options.onRedirect(context) === false) {
        throw new Error(`Redirect callback rejected target: ${targetUrl.href}`);
      }
      if (targetUrl.origin !== currentUrl.origin) headers = withoutCrossOriginAuthorization(headers);
      currentUrl = targetUrl;
      redirectCount += 1;
    }
  }
}

module.exports = {
  createAbortController,
  createResolverLookup,
  createTrustedHttpsAgent,
  isTransientNetworkError,
  RateLimitedHttpClient,
  releaseResponseBody,
  retryAfterMilliseconds,
  retryRequest,
  sleep
};
