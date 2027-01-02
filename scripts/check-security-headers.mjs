import fs from "node:fs";

const headers = fs.readFileSync("_headers", "utf8");
const required = [
  ["Strict-Transport-Security", /Strict-Transport-Security:\s*max-age=31536000(?:;\s*includeSubDomains)?/i],
  ["Content-Security-Policy", /Content-Security-Policy:\s*[^\n]+/i],
  ["X-Content-Type-Options", /X-Content-Type-Options:\s*nosniff/i],
  ["X-Frame-Options", /X-Frame-Options:\s*DENY/i],
  ["Referrer-Policy", /Referrer-Policy:\s*strict-origin-when-cross-origin/i],
  ["Cross-Origin-Opener-Policy", /Cross-Origin-Opener-Policy:\s*same-origin/i],
  ["Cross-Origin-Resource-Policy", /Cross-Origin-Resource-Policy:\s*same-origin/i],
  ["X-Permitted-Cross-Domain-Policies", /X-Permitted-Cross-Domain-Policies:\s*none/i],
];
for (const [name, pattern] of required) {
  if (!pattern.test(headers)) throw new Error("Missing or invalid header configuration: " + name);
}
const html = fs.readFileSync("index.html", "utf8");
const htmlCsp = html.match(/http-equiv=["']Content-Security-Policy["'] content=["']([^"]+)["']/i)?.[1] ?? "";
if (!htmlCsp) throw new Error("Missing or malformed CSP meta tag in index.html");
if (htmlCsp.includes("<meta")) throw new Error("Malformed unclosed CSP meta tag detected");
if (htmlCsp.includes("'unsafe-inline'")) throw new Error("CSP must not contain 'unsafe-inline'");
for (const directive of ["default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'", "manifest-src 'self'", "worker-src 'self'", "media-src 'self'"]) {
  if (!htmlCsp.includes(directive)) throw new Error("Browser CSP missing directive: " + directive);
}
const headerCsp = headers.match(/Content-Security-Policy:\s*([^\n]+)/i)?.[1] ?? "";
if (!headerCsp.includes("frame-ancestors 'none'")) throw new Error("_headers CSP missing frame-ancestors 'none'");
if (headerCsp.includes("'unsafe-inline'")) throw new Error("_headers CSP must not contain 'unsafe-inline'");
console.log("PASS: strict CSP (zero unsafe-inline) and all security headers validated.");
