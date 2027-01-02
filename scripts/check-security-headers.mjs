import fs from "node:fs";

const headers = fs.readFileSync("_headers", "utf8");
const headerCsp = headers.match(/Content-Security-Policy:\s*([^\n]+)/i)?.[1] ?? "";
if (!headerCsp) throw new Error("Missing Content-Security-Policy in _headers");

const requiredHeaders = [
  ["Strict-Transport-Security", /Strict-Transport-Security:\s*max-age=31536000(?:;\s*includeSubDomains)?/i],
  ["X-Content-Type-Options", /X-Content-Type-Options:\s*nosniff/i],
  ["X-Frame-Options", /X-Frame-Options:\s*DENY/i],
  ["Referrer-Policy", /Referrer-Policy:\s*strict-origin-when-cross-origin/i],
  ["Cross-Origin-Opener-Policy", /Cross-Origin-Opener-Policy:\s*same-origin/i],
  ["X-Permitted-Cross-Domain-Policies", /X-Permitted-Cross-Domain-Policies:\s*none/i],
];
for (const [name, pattern] of requiredHeaders) {
  if (!pattern.test(headers)) throw new Error("Missing or invalid header configuration: " + name);
}

const html = fs.readFileSync("index.html", "utf8");
const htmlCsp = html.match(/http-equiv=["']Content-Security-Policy["']\s+content="([^"]+)"/i)?.[1] ?? "";
if (!htmlCsp) throw new Error("Missing or malformed CSP meta tag in index.html");
if (htmlCsp.includes("'unsafe-inline'")) throw new Error("HTML CSP must not contain 'unsafe-inline'");
for (const directive of ["default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'"]) {
  if (!htmlCsp.includes(directive)) throw new Error("Browser CSP missing directive: " + directive);
}

const wasmerConfig = fs.readFileSync("settings/config.toml", "utf8");
const wasmerCsp = wasmerConfig.match(/Content-Security-Policy\s*=\s*"([^"]+)"/i)?.[1] ?? "";
if (!wasmerCsp) throw new Error("Wasmer response CSP is missing from settings/config.toml");
if (wasmerCsp !== headerCsp) throw new Error("Wasmer CSP and _headers CSP must stay identical");
for (const name of ["Strict-Transport-Security", "X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy"]) {
  if (!new RegExp("^" + name + "\\s*=", "mi").test(wasmerConfig)) {
    throw new Error("Wasmer response-header configuration missing: " + name);
  }
}

process.stdout.write("PASS: configured browser, GitHub Pages, and Wasmer security policies.\\n");
