import fs from "node:fs";
import vm from "node:vm";

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync("data/watches.js", "utf8"), ctx);
const products = ctx.window.TIME_LUX_PRODUCTS || [];
const studio = ctx.window.TIME_LUX_STUDIO || { frames: [] };

const ids = products.map(p => p.id);
if (new Set(ids).size !== ids.length) throw new Error("Duplicate product IDs detected.");

const brands = new Set(products.map(p => p.brand));
const allGallery = products.flatMap(p => p.gallery || []);
const localStudioFiles = (studio.frames || []).filter(f => fs.existsSync(f.src));

console.log("TIME LUX Preview Catalogue Audit");
console.log("Catalog products:", products.length, "/ target: 100");
console.log("Brands:", brands.size, "/ target: 10");
console.log("Orderable (DB-validated):", products.filter(p => p.orderable === true).map(p => p.id).join(", "));
console.log("Active gallery URLs:", allGallery.length);
console.log("Local 10-angle studio files present:", localStudioFiles.length, "/ 10");
console.log("Missing external image slots to license:", products.length * 10 - allGallery.length);
