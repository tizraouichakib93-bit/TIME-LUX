import fs from "node:fs";
import path from "node:path";

const output = "public";
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const file of ["index.html", "styles.css", "app.min.js"]) {
  if (!fs.existsSync(file)) throw new Error("Missing deployable asset: " + file);
  fs.copyFileSync(file, path.join(output, file));
}
fs.mkdirSync(path.join(output, "assets", "studio"), { recursive: true });
fs.copyFileSync("assets/favicon.svg", path.join(output, "assets", "favicon.svg"));
for (const entry of fs.readdirSync("assets/studio")) {
  if (entry.endsWith(".webp")) fs.copyFileSync(path.join("assets/studio", entry), path.join(output, "assets", "studio", entry));
}
const files = [];
const walk = dir => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(full);
  }
};
walk(output);
if (files.some(file => /(?:supabase|migrations|\.git|\.env|README|SECURITY)/i.test(file))) {
  throw new Error("A non-public source/configuration file entered the Wasmer public package.");
}
console.log("PASS: isolated Wasmer public package contains " + files.length + " files.");
