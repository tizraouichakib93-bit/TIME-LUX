import fs from "node:fs";
import vm from "node:vm";

const ctx = { window: {} };
const sources = [
  "data/catalog/index.js",
  "data/studio.js",
  ...fs.readdirSync("data/catalog/brands").filter(file => file.endsWith(".js")).sort().map(file => "data/catalog/brands/" + file),
  "data/catalog/finalize.js"
];
for (const source of sources) vm.runInNewContext(fs.readFileSync(source, "utf8"), ctx);
const products = ctx.window.TIME_LUX_PRODUCTS || [];
const studio = ctx.window.TIME_LUX_STUDIO || { frames: [] };

const ids = products.map(p => p.id);
const brands = new Set(products.map(p => p.brand));
const allGallery = products.flatMap(p => p.gallery || []);
const localStudioFiles = (studio.frames || []).filter(f => typeof f.src === "string" && fs.existsSync(f.src));
const missingStudio = (studio.frames || []).filter(f => typeof f.src !== "string" || !fs.existsSync(f.src));

if (products.length !== 60) throw new Error(`Expected 60 catalogue references; found ${products.length}.`);
if (new Set(ids).size !== ids.length) throw new Error("Duplicate product IDs detected.");
if (brands.size !== 16) throw new Error(`Expected 16 maisons; found ${brands.size}.`);
if (products.some(p => !p.brand || !p.name || !p.reference || !p.image)) {
  throw new Error("A product is missing a required identity or image field.");
}
if (missingStudio.length) throw new Error(`Missing local studio assets: ${missingStudio.map(f => f.src).join(", ")}`);

process.stdout.write([
  "TIME LUX catalogue audit",
  `Catalogue references: ${products.length}`,
  `Maisons: ${brands.size}`,
  `Server-orderable IDs: ${products.filter(p => p.orderable === true).map(p => p.id).join(", ") || "none"}`,
  `Gallery entries: ${allGallery.length}`,
  `Local studio images: ${localStudioFiles.length}/${studio.frames.length}`,
  `Gallery slots not represented by a provided URL: ${Math.max(0, products.length * 10 - allGallery.length)}`,
  "Note: external product image URLs are not counted as locally stored or rights-verified assets."
].join("\n") + "\n");
