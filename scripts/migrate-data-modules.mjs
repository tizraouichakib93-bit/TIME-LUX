import fs from "node:fs";
import vm from "node:vm";

const oldCatalog = "data/watches.js";
const oldLocales = "i18n.js";
const migrated = fs.existsSync("data/catalog/index.js") &&
  fs.existsSync("data/catalog/finalize.js") &&
  fs.existsSync("i18n/index.js") &&
  fs.existsSync("data/studio.js");
const slug = value => value.toLowerCase()
  .replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss")
  .replace(/é/g, "e").replace(/è/g, "e").replace(/ê/g, "e").replace(/à/g, "a")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

if (!fs.existsSync(oldCatalog) && !fs.existsSync(oldLocales) && migrated) {
  // Repair any previously generated file names from their embedded brand, not from a lossy slug.
  const dir = "data/catalog/brands";
  for (const filename of fs.readdirSync(dir).filter(file => file.endsWith(".js"))) {
    const context = { window: { TIME_LUX_PRODUCTS: [] } };
    vm.runInNewContext(fs.readFileSync(dir + "/" + filename, "utf8"), context, { timeout: 1000 });
    const brand = context.window.TIME_LUX_PRODUCTS[0]?.brand;
    if (!brand) throw new Error("Brand module has no product identity: " + filename);
    const target = slug(brand) + ".js";
    if (target !== filename) {
      if (fs.existsSync(dir + "/" + target)) throw new Error("Brand module target already exists: " + target);
      fs.renameSync(dir + "/" + filename, dir + "/" + target);
    }
  }
  console.log("PASS: data sources are modular and brand filenames are normalized.");
  process.exit(0);
}
if (!fs.existsSync(oldCatalog) || !fs.existsSync(oldLocales)) {
  throw new Error("Both original data files are required; refusing a partial migration.");
}

const oldData = { window: {} };
vm.runInNewContext(fs.readFileSync(oldCatalog, "utf8"), oldData, { timeout: 2000 });
const products = oldData.window.TIME_LUX_PRODUCTS;
const studio = oldData.window.TIME_LUX_STUDIO;
if (!Array.isArray(products) || products.length !== 60 || new Set(products.map(p => p.id)).size !== 60) {
  throw new Error("The original 60-product catalogue failed validation.");
}
if (!studio || !Array.isArray(studio.frames) || studio.frames.length !== 10) {
  throw new Error("The original 10-frame Studio data failed validation.");
}

const oldI18n = { window: {} };
vm.runInNewContext(fs.readFileSync(oldLocales, "utf8"), oldI18n, { timeout: 2000 });
const translations = oldI18n.window.TIME_LUX_I18N;
if (!translations || !translations.fr || !translations.en) {
  throw new Error("The original French/English dictionaries failed validation.");
}

// Keep the 60 watch records as data-only brand modules; no business rules move into the UI.
fs.rmSync("data/catalog", { recursive: true, force: true });
fs.rmSync("i18n", { recursive: true, force: true });
fs.mkdirSync("data/catalog/brands", { recursive: true });
fs.mkdirSync("i18n", { recursive: true });

fs.writeFileSync("data/catalog/index.js",
  "// Catalogue collection: each maison owns a separate data-only source file.\nwindow.TIME_LUX_PRODUCTS = [];\n");
fs.writeFileSync("data/catalog/finalize.js",
  "// Preserve the original ascending reference order after brand modules append their records.\nwindow.TIME_LUX_PRODUCTS.sort((a, b) => a.id - b.id);\n");
fs.writeFileSync("data/studio.js",
  "// Editorial Studio frames are separate from the commercial 60-watch catalogue.\nwindow.TIME_LUX_STUDIO = " +
  JSON.stringify(studio, null, 2) + ";\n");

const brands = [...new Set(products.map(p => p.brand))];
for (const brand of brands) {
  const rows = products.filter(p => p.brand === brand);
  const filename = "data/catalog/brands/" + slug(brand) + ".js";
  const source = "// " + brand + " records; IDs, orderability and price classifications are retained verbatim.\n" +
    "window.TIME_LUX_PRODUCTS.push(...(" + JSON.stringify(rows, null, 2) + "));\n";
  fs.writeFileSync(filename, source);
}

// Locale dictionaries are separate source modules but are bundled into one browser request.
fs.writeFileSync("i18n/index.js", "// Shared namespace for the French and English interface dictionaries.\nwindow.TIME_LUX_I18N = {};\n");
for (const locale of ["fr", "en"]) {
  fs.writeFileSync("i18n/" + locale + ".js",
    "// " + locale.toUpperCase() + " interface strings; keep keys aligned across both locales.\n" +
    "window.TIME_LUX_I18N." + locale + " = " + JSON.stringify(translations[locale], null, 2) + ";\n");
}

// Verify the generated modules before removing the two superseded monolithic data files.
const checkData = { window: {} };
const brandFiles = fs.readdirSync("data/catalog/brands").filter(file => file.endsWith(".js")).sort();
for (const file of ["data/catalog/index.js", "data/studio.js",
  ...brandFiles.map(file => "data/catalog/brands/" + file), "data/catalog/finalize.js"]) {
  vm.runInNewContext(fs.readFileSync(file, "utf8"), checkData, { timeout: 2000 });
}
const expectedProducts = products.slice().sort((a, b) => a.id - b.id);
if (JSON.stringify(checkData.window.TIME_LUX_PRODUCTS) !== JSON.stringify(expectedProducts) ||
    JSON.stringify(checkData.window.TIME_LUX_STUDIO) !== JSON.stringify(studio)) {
  throw new Error("Catalogue equivalence check failed; original files were not deleted.");
}
const checkI18n = { window: {} };
for (const file of ["i18n/index.js", "i18n/fr.js", "i18n/en.js"]) {
  vm.runInNewContext(fs.readFileSync(file, "utf8"), checkI18n, { timeout: 2000 });
}
if (JSON.stringify(checkI18n.window.TIME_LUX_I18N) !== JSON.stringify(translations)) {
  throw new Error("Locale equivalence check failed; original files were not deleted.");
}

fs.rmSync(oldCatalog);
fs.rmSync(oldLocales);
console.log("PASS: split 60 watches into " + brands.length + " maison modules and both locale dictionaries with exact data equivalence.");
