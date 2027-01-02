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

// Keep the original JPEG files; WebP files are separate production derivatives.
for (const name of names) {
  const input = path.join("assets/studio", name + ".jpg");
  const output = path.join("assets/studio", name + ".webp");
  if (!fs.existsSync(input)) throw new Error("Original Studio JPEG is missing: " + input);
  if (!checkOnly) {
    await sharp(input)
      .rotate()
      .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 6 })
      .toFile(output);
  }
  if (!fs.existsSync(output)) throw new Error("Missing WebP output: " + output);
  const bytes = fs.readFileSync(output);
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error("Invalid WebP image: " + output);
  }
  if (bytes.length > limit) throw new Error("WebP image exceeds 300 KB: " + output + " (" + bytes.length + " bytes)");
}

const excluded = new Set([".git", "node_modules", "public", "tests", "scripts", "assets", "supabase"]);
function updateRuntimeReferences(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!excluded.has(entry.name)) updateRuntimeReferences(path.join(directory, entry.name));
      continue;
    }
    if ((!entry.name.endsWith(".js") && !entry.name.endsWith(".html")) || entry.name === "app.min.js") continue;
    const file = path.join(directory, entry.name);
    const original = fs.readFileSync(file, "utf8");
    const updated = names.reduce((text, name) =>
      text.split("assets/studio/" + name + ".jpg").join("assets/studio/" + name + ".webp"), original);
    if (!checkOnly && updated !== original) fs.writeFileSync(file, updated);
    if (names.some(name => updated.includes("assets/studio/" + name + ".jpg"))) {
      throw new Error("A runtime Studio reference still uses a JPEG: " + file);
    }
  }
}
updateRuntimeReferences(".");
console.log("PASS: ten Studio images are valid WebP files below 300 KB; original JPEGs remain untouched.");
