const dns = require("dns");
const fs = require("fs");
const path = require("path");

const {
  createResolverLookup,
  createTrustedHttpsAgent,
  RateLimitedHttpClient
} = require("./http-client.cjs");

const TECH110_HOSTNAME = "www.tech110.net";
const TECH110_INTERMEDIATE_CERTIFICATE_PATH = path.join(
  __dirname,
  "certificates",
  "geotrust-g2-tls-cn-rsa4096-sha256-2022-ca1.pem"
);

function createTech110HttpClient(options = {}) {
  const resolver = options.resolver || new dns.Resolver();
  resolver.setServers(["8.8.8.8", "1.1.1.1"]);
  const lookup = createResolverLookup(resolver);
  const intermediateCertificate = fs.readFileSync(TECH110_INTERMEDIATE_CERTIFICATE_PATH, "utf8");
  const agent = createTrustedHttpsAgent({
    lookup,
    extraCaCertificates: [intermediateCertificate]
  });
  return new RateLimitedHttpClient({
    minimumIntervalMs: options.minimumIntervalMs || 500,
    timeoutMs: options.timeoutMs || 30000,
    agentByHost: { [TECH110_HOSTNAME]: agent }
  });
}

module.exports = {
  createTech110HttpClient,
  TECH110_HOSTNAME,
  TECH110_INTERMEDIATE_CERTIFICATE_PATH
};
