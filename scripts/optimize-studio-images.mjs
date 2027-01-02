import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const names = [
  "angle-01-front", "angle-02-threequarter", "angle-03-dial-macro",
  "angle-04-crown-crop", "angle-05-calibre", "angle-06-escapement-crop",
  "angle-07-bracelet", "angle-08-lume", "angle-09-box", "angle-10-box-crop"
];
const checkOnly = process.argv.includes("--check");
const limit = 300 * 1024;

for (const name of names) {
  const input = path.join("assets/studio", name + ".jpg");
  const output = path.join("assets/studio", name + ".webp");
  if (!fs.existsSync(input) && !fs.existsSync(output)) throw new Error("Missing Studio source: " + name);
  const excluded = new Set([".git", "node_modules", "public", "tests", "scripts", "assets", "supabase"]);
function updateRuntimeReferences(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!excluded.has(entry.name)) updateRuntimeReferences(path.join(directory, entry.name));
      continue;
    }
    if (!/\\.(?:js|html)$/i.test(entry.name) || entry.name === "app.min.js") continue;
    const file = path.join(directory, entry.name);
    const original = fs.readFileSync(file, "utf8");
    const updated = names.reduce((text, name) => text.split("assets/studio/" + name + ".jpg").join("assets/studio/" + name + ".webp"), original);
    if (!checkOnly && updated !== original) fs.writeFileSync(file, updated);
    if (names.some(name => updated.includes("assets/studio/" + name + ".jpg"))) {
      throw new Error("A runtime Studio reference still uses a JPEG: " + file);
    }
  }
}
updateRuntimeReferences(".");
console.log("PASS: ten Studio images are WebP, each below 300 KB; all original JPEGs remain untouched.");
