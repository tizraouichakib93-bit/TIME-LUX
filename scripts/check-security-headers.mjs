import fs from "node:fs";

const headers = fs.readFileSync("_headers", "utf8");
const headerCsp = headers.match(/^\s*Content-Security-Policy:\s*([^\n]+)/im)?.[1] ?? "";
if (!headerCsp) throw new Error("Missing Content-Security-Policy in _headers");

const expectedHeaders = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Cross-Origin-Opener-Policy": "same-origin",
};

const headerLines = headers.split(/\r?\n/).map(line => line.trim());
for (const [name, value] of Object.entries(expectedHeaders)) {
  if (!headerLines.includes(name + ": " + value)) {
    throw new Error("_headers has a missing or invalid response header: " + name);
  }
}

const html = fs.readFileSync("index.html", "utf8");
const htmlCsp = html.match(/http-equiv=["']Content-Security-Policy["']\s+content="([^"]+)"/i)?.[1] ?? "";

if (!htmlCsp) throw new Error("Missing or malformed CSP meta tag in index.html");

function parseCsp(policy) {
  return new Map(policy.split(";").map(part => {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    return [tokens.shift(), tokens.sort().join(" ")];
  }).filter(([name]) => name));
}

const headerDirectives = parseCsp(headerCsp);
const htmlDirectives = parseCsp(htmlCsp);
const sharedDirectives = [
  "default-src", "base-uri", "object-src", "form-action",
  "upgrade-insecure-requests", "script-src", "frame-src",
  "style-src", "font-src", "img-src", "connect-src"
];
for (const directive of sharedDirectives) {
  if (!headerDirectives.has(directive) || !htmlDirectives.has(directive)) {
    throw new Error("Both CSP policies must define " + directive);
  }
  if (headerDirectives.get(directive) !== htmlDirectives.get(directive)) {
    throw new Error("CSP directive differs between index.html and _headers: " + directive);
  }
}
if (headerDirectives.get("frame-ancestors") !== "'none'") {
  throw new Error("_headers CSP must deny framing with frame-ancestors 'none'");
}
for (const directive of ["script-src", "frame-src", "img-src", "connect-src"]) {
  if (headerDirectives.get(directive).split(" ").includes("*")) {
    throw new Error("Wildcard source is not allowed in CSP directive: " + directive);
  }
}

const requiredDirectives = ["default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'"];
for (const [name, policy] of [["index.html", htmlCsp], ["_headers", headerCsp]]) {
  if (policy.includes("'unsafe-inline'")) throw new Error(name + " CSP must not contain 'unsafe-inline'");
  for (const directive of requiredDirectives) {
    if (!policy.includes(directive)) throw new Error(name + " CSP missing directive: " + directive);
  }
}

const wasmerConfig = fs.readFileSync("settings/config.toml", "utf8");
if (!/^security-headers\s*=\s*true\s*$/m.test(wasmerConfig)) {
  throw new Error("Wasmer built-in security headers must be enabled");
}
const wasmerCsp = wasmerConfig.match(/^\s*Content-Security-Policy\s*=\s*"([^"]+)"/im)?.[1] ?? "";
if (!wasmerCsp) throw new Error("Wasmer response CSP is missing from settings/config.toml");
if (wasmerCsp !== headerCsp) throw new Error("Wasmer CSP and _headers CSP must stay identical");

const wasmerLines = wasmerConfig.split(/\r?\n/).map(line => line.trim());
for (const [name, value] of Object.entries(expectedHeaders)) {
  if (!wasmerLines.includes(name + ' = "' + value + '"')) {
    throw new Error("Wasmer response-header configuration missing or invalid: " + name);
  }
}

const wasmerManifest = fs.readFileSync("wasmer.toml", "utf8");
const wasmerApp = fs.readFileSync("app.yaml", "utf8");
for (const required of ["kind: wasmer.io/App.v0", "owner: tizraouichakib93-bit", "name: time-lux", "package: ."]) {
  if (!wasmerApp.includes(required)) throw new Error("Wasmer app.yaml is missing required deployment wiring: " + required);
}

for (const required of [
  '"wasmer/static-web-server" = "^1"',
  '"/public" = "public"',
  '"/settings" = "settings"',
  'module = "wasmer/static-web-server:webserver"',
  'main-args = ["-w", "/settings/config.toml"]'
]) {
  if (!wasmerManifest.includes(required)) throw new Error("Wasmer manifest missing required static-site wiring: " + required);
}
if (!wasmerConfig.includes('root = "/public"')) throw new Error("Wasmer must serve the isolated public directory");

console.log("PASS: browser, GitHub Pages, and Wasmer security policies are consistent.");
