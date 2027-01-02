import fs from "node:fs";
import { minify } from "terser";
import { CLIENT_FILES } from "./client-files.mjs";

for (const file of CLIENT_FILES) {
  if (!fs.existsSync(file)) throw new Error("Missing client source: " + file);
}
const source = CLIENT_FILES.map(file => {
  return "\n;\n/* source: " + file + " */\n" + fs.readFileSync(file, "utf8");
}).join("\n");
const result = await minify(source, {
  compress: { passes: 2 },
  mangle: { toplevel: false },
  format: { comments: false }
});
if (!result.code) throw new Error("Terser returned an empty browser bundle.");
fs.writeFileSync("app.min.js", result.code + "\n");
console.log("PASS: " + CLIENT_FILES.length + " ordered scripts bundled into app.min.js (" + Buffer.byteLength(result.code) + " bytes).");
