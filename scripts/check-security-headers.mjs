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

const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
for (const [name, value] of Object.entries(expectedHeaders)) {
  const escapedName = escapeRegExp(name);
  const escapedValue = escapeRegExp(value);
  if (!new RegExp("^\\s*" + escapedName + ":\\s*" + escapedValue + "\\s*$", "mi").test(headers)) {
    throw new Error("_headers has a missing or invalid response header: " + name);
  }
}

const html = fs.readFileSync("index.html", "utf8");
const metaTag = html.match(/<meta[^>]+http-equiv=["']Content-Security-Policy["'][^>]*>/i)?.[0] ?? "";
const htmlCsp = metaTag.match(/content=(["'])(.*?)\\1/i)?.[2] ?? "";
if (!htmlCsp) throw new Error("Missing or malformed CSP meta tag in index.html");

const requiredDirectives = ["default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'"];
for (const [name, policy] of [["index.html", htmlCsp], ["_headers", headerCsp]]) {
  if (policy.includes("'unsafe-inline'")) throw new Error(name + " CSP must not contain 'unsafe-inline'");
  for (const directive of requiredDirectives) {
    if (!policy.includes(directive)) throw new Error(name + " CSP missing directive: " + directive);
  }
}

const wasmerConfig = fs.readFileSync("settings/config.toml", "utf8");
const wasmerCsp = wasmerConfig.match(/^\s*Content-Security-Policy\s*=\s*"([^"]+)"/im)?.[1] ?? "";
if (!wasmerCsp) throw new Error("Wasmer response CSP is missing from settings/config.toml");
if (wasmerCsp !== headerCsp) throw new Error("Wasmer CSP and _headers CSP must stay identical");

for (const [name, value] of Object.entries(expectedHeaders)) {
  const pattern = new RegExp("^\\s*" + escapeRegExp(name) + "\\s*=\\s*\"" + escapeRegExp(value) + "\"\\s*$", "mi");
  if (!pattern.test(wasmerConfig)) {
    throw new Error("Wasmer response-header configuration missing or invalid: " + name);
  }
}

process.stdout.write("PASS: browser, GitHub Pages, and Wasmer security policies are consistent.\\n");
