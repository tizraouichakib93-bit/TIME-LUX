import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const context = { window: {} };
vm.runInNewContext(fs.readFileSync("data/watches.js", "utf8"), context);
const products = context.window.TIME_LUX_PRODUCTS;
const studio = context.window.TIME_LUX_STUDIO;

test("catalogue contains 60 uniquely identified watches across 16 maisons", () => {
  assert.equal(products.length, 60);
  assert.equal(new Set(products.map(p => p.id)).size, 60);
  assert.equal(new Set(products.map(p => p.brand)).size, 16);
});

test("every catalogue entry has identity, price classification and an image", () => {
  const priceTypes = ["verified", "estimate", "request", "complication"];
  for (const p of products) {
    assert.ok(Number.isSafeInteger(p.id), "invalid id: " + p.id);
    assert.ok(p.brand && p.name && p.reference, "missing identity on " + p.id);
    assert.ok(typeof p.image === "string" && p.image.length > 0, "missing image on " + p.id);
    assert.ok(priceTypes.includes(p.priceType), "invalid price type on " + p.id);
  }
});

test("only the three explicitly approved references are orderable", () => {
  assert.deepEqual(Array.from(products.filter(p => p.orderable === true), p => p.id), [3, 4, 5]);
});

test("all ten local studio images exist", () => {
  assert.equal(studio.frames.length, 10);
  for (const frame of studio.frames) assert.ok(fs.existsSync(frame.src), "missing " + frame.src);
});

test("loaded application scripts contain no dynamic HTML parsing sinks", () => {
  for (const file of ["app.js", "features/atelier-utils.js", "features/translations.js", "features/hero.js", "features/advisor.js", "features/catalogue.js", "features/product-details.js", "features/commerce.js", "features/events.js", "core/persistence.js", "core/catalog-state.js", "ai-advisor.js", "data/watches.js", "i18n.js"]) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /\.innerHTML\s*=|insertAdjacentHTML\s*\(/, file);
  }
});

test("index loads the data modules before the application", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const order = ["supabase-config.js", "i18n.js", "data/watches.js", "ai-advisor.js", "app.js"];
  let previous = -1;
  for (const file of order) {
    const position = html.indexOf(file);
    assert.ok(position > previous, file + " is missing or loaded out of order");
    previous = position;
  }
});

test("application controller stays small and feature modules are separated", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.ok(app.split("\n").length < 260, "app.js should remain a small bootstrap/controller");
  assert.ok(fs.existsSync("features/translations.js"));
  assert.ok(fs.existsSync("features/hero.js"));
  assert.ok(fs.existsSync("features/advisor.js"));
  assert.ok(fs.existsSync("features/catalogue.js"));
  assert.ok(fs.existsSync("features/product-details.js"));
  assert.ok(fs.existsSync("features/commerce.js"));
  assert.ok(fs.existsSync("features/events.js"));
  assert.ok(fs.existsSync("core/persistence.js"));
  assert.ok(fs.existsSync("core/catalog-state.js"));
});

test("classic script dependencies are loaded before their consumers", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const order = [
    "core/persistence.js",
    "supabase-config.js",
    "i18n.js",
    "data/watches.js",
    "core/catalog-state.js",
    "ai-advisor.js",
    "features/translations.js",
    "features/hero.js",
    "features/advisor.js",
    "features/catalogue.js",
    "features/product-details.js",
    "features/commerce.js",
    "app.js",
    "features/events.js"
  ];
  let previous = -1;
  for (const file of order) {
    const position = html.indexOf(file);
    assert.ok(position > previous, file + " is missing or loaded out of order");
    previous = position;
  }
});

test("persistence module exposes a frozen and safe core API", () => {
  const context = {
    URL,
    window: { localStorage: {
      getItem: key => key === "timelux-lang" ? "en" : null,
      setItem: () => {}
    } }
  };
  vm.runInNewContext(fs.readFileSync("core/persistence.js", "utf8"), context);
  const core = context.window.TIME_LUX_CORE;
  assert.equal(core.loadLang(), "en");
  assert.equal(core.safeUrl("https://example.com/a.jpg"), "https://example.com/a.jpg");
  assert.equal(core.safeUrl("javascript:alert(1)"), "");
  assert.ok(Object.isFrozen(core));
});

test("catalogue state module validates cart and saved product IDs", () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync("core/catalog-state.js", "utf8"), context);
  const products = [{ id: 1 }, { id: 2 }];
  const storage = {
    "timelux-cart-v3": [{ id: 1, qty: 2 }, { id: 99, qty: 1 }, { id: 2, qty: 8 }],
    "timelux-favs-v2": [1, 99, 2, 1]
  };
  const state = context.window.TIME_LUX_CATALOG_STATE.create(products, key => storage[key] || []);
  assert.deepEqual(Array.from(state.loadCart(), item => [item.id, item.qty]), [[1, 2]]);
  assert.deepEqual(Array.from(state.loadIdSet("timelux-favs-v2")), [1, 2]);
});
