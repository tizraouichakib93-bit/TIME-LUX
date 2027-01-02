import fs from "node:fs";

const brandFiles = fs.readdirSync("data/catalog/brands")
  .filter(file => file.endsWith(".js"))
  .sort()
  .map(file => "data/catalog/brands/" + file);

export const CLIENT_FILES = [
  "core/persistence.js",
  "supabase-config.js",
  "i18n/index.js",
  "i18n/fr.js",
  "i18n/en.js",
  "data/catalog/index.js",
  "data/studio.js",
  ...brandFiles,
  "data/catalog/finalize.js",
  "core/catalog-state.js",
  "core/catalog-query.js",
  "ai-advisor.js",
  "features/atelier-utils.js",
  "features/translations.js",
  "features/hero.js",
  "features/advisor.js",
  "features/catalogue.js",
  "features/product-details.js",
  "features/commerce.js",
  "features/events.js",
  "features/auth.js",
  "app.js"
];
