import fs from "node:fs";

const headers = fs.readFileSync("_headers", "utf8");
const required = [
  ["Strict-Transport-Security", /Strict-Transport-Security:\s*max-age=31536000(?:;\s*includeSubDomains)?/i],
  ["Content-Security-Policy", /Content-Security-Policy:\s*[^\n]+/i],
  ["X-Content-Type-Options", /X-Content-Type-Options:\s*nosniff/i],
  ["X-Frame-Options", /X-Frame-Options:\s*DENY/i],
  ["Referrer-Policy", /Referrer-Policy:\s*strict-origin-when-cross-origin/i],
];
for (const [name, pattern] of required) {
  if (!pattern.test(headers)) throw new Error("Missing or invalid header configuration: " + name);
}
const html = fs.readFileSync("index.html", "utf8");
const htmlCsp = html.match(/http-equiv=["']Content-Security-Policy["'] content=["']([^"']+)["']/i)?.[1] ?? "";
if (!htmlCsp) throw new Error("Missing browser-level CSP fallback in index.html");
for (const directive of ["manifest-src 'self'", "worker-src 'self'", "media-src 'self'"]) {
  if (!htmlCsp.includes(directive)) throw new Error("Browser CSP fallback is missing directive: " + directive);
}
const csp = headers.match(/Content-Security-Policy:\s*([^\n]+)/i)?.[1] ?? "";
for (const directive of ["default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'", "frame-ancestors 'none'", "upgrade-insecure-requests"]) {
  if (!csp.includes(directive)) throw new Error("CSP is missing directive: " + directive);
}
if (!headers.includes("Cross-Origin-Opener-Policy: same-origin")) throw new Error("Missing Cross-Origin-Opener-Policy");
if (!headers.includes("X-Permitted-Cross-Domain-Policies: none")) throw new Error("Missing X-Permitted-Cross-Domain-Policies");
console.log("PASS: all five required response-header configurations and CSP directives are present in _headers.");
console.log("IMPORTANT: GitHub Pages ignores _headers; these checks validate configuration only, not live HTTP delivery.");
