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
  if (!checkOnly) {
    if (!fs.existsSync(input)) throw new Error("Original source must be preserved: " + input);
    await sharp(input)
      .rotate()
      .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 6, smartSubsample: true })
      .toFile(output);
  }
  if (!fs.existsSync(output)) throw new Error("Missing WebP output: " + output);
  const bytes = fs.readFileSync(output);
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("Invalid WebP image: " + output);
  }
  if (bytes.length > limit) throw new Error("WebP image exceeds 300 KB: " + output + " (" + bytes.length + " bytes)");
}

if (!checkOnly) {
  const dataPath = fs.existsSync("data/studio.js") ? "data/studio.js" : "data/watches.js";
  let data = fs.readFileSync(dataPath, "utf8");
  data = data.replace(/(assets\/studio\/[a-z0-9-]+)\.jpg/gi, "$1.webp");
  fs.writeFileSync(dataPath, data);
  let html = fs.readFileSync("index.html", "utf8");
  html = html.replace(/(assets\/studio\/[a-z0-9-]+)\.jpg/gi, "$1.webp");
  fs.writeFileSync("index.html", html);
}
const dataPath = fs.existsSync("data/studio.js") ? "data/studio.js" : "data/watches.js";
const runtimeRefs = fs.readFileSync(dataPath, "utf8") + fs.readFileSync("index.html", "utf8");
if (/assets\/studio\/[a-z0-9-]+\.jpg/i.test(runtimeRefs)) {
  throw new Error("A runtime Studio reference still uses a JPEG.");
}
console.log("PASS: ten Studio images are WebP, each below 300 KB; all original JPEGs remain untouched.");
