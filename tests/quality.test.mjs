import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { CLIENT_FILES } from "../scripts/client-files.mjs";

const context = { window: {} };
const catalogSources = [
  "data/catalog/index.js",
  "data/studio.js",
  ...fs.readdirSync("data/catalog/brands").filter(file => file.endsWith(".js")).sort().map(file => "data/catalog/brands/" + file),
  "data/catalog/finalize.js"
];
for (const file of catalogSources) vm.runInNewContext(fs.readFileSync(file, "utf8"), context);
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
  for (const frame of studio.frames) {
    assert.ok(frame.src.endsWith(".webp"));
    assert.ok(fs.existsSync(frame.src), "missing " + frame.src);
    assert.ok(fs.existsSync(frame.src.replace(/\\.webp$/, ".jpg")), "original image must be preserved");
    const bytes = fs.readFileSync(frame.src);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    assert.ok(bytes.length <= 300 * 1024, "image exceeds 300 KB: " + frame.src);
  }
});

test("loaded application scripts contain no dynamic HTML parsing sinks", () => {
  for (const file of CLIENT_FILES) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /\.innerHTML\s*=|insertAdjacentHTML\s*\(/, file);
  }
});

test("index loads the data modules before the application", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.ok(html.includes('<script src="app.min.js?v=20270102-audit1" defer></script>'));
  assert.equal((html.split("<script").length - 1), 1);
  assert.equal(html.includes("https://challenges.cloudflare.com/turnstile/v0/api.js"), false);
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
  assert.ok(fs.existsSync("core/catalog-query.js"));
});

test("classic script dependencies are loaded before their consumers", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.equal(html.split("<script").length - 1, 1, "one bundled script should be loaded");
  assert.ok(CLIENT_FILES.indexOf("core/persistence.js") < CLIENT_FILES.indexOf("supabase-config.js"));
  assert.equal(CLIENT_FILES[CLIENT_FILES.length - 1], "app.js");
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


test("HTML contains unique IDs and every local resource resolves", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, "duplicate HTML id attributes detected");
  const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
    .map(match => match[1].split("?")[0])
    .filter(ref => ref && !/^(?:https?:|#|mailto:|tel:|data:)/i.test(ref));
  for (const ref of refs) {
    assert.ok(fs.existsSync(ref), "missing local HTML resource: " + ref);
  }
});

test("loaded scripts only query IDs that exist in the document", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
  const scripts = CLIENT_FILES;
  for (const file of scripts) {
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(/\$\(["']#([A-Za-z0-9_-]+)["']\)/g)) {
      assert.ok(ids.has(match[1]), file + " queries missing #" + match[1]);
    }
  }
});

test("obsolete nested preview copy is not part of the deployed repository", () => {
  assert.equal(fs.existsSync("TIME-LUX-preview"), false);
});


test("catalogue query rules filter favourites, availability and text without mutating source", () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync("core/catalog-query.js", "utf8"), context);
  const query = context.window.TIME_LUX_CATALOG_QUERY;
  const sample = [
    { id: 1, name: "Alpha", brand: "Rolex", category: "Sport", reference: "A1", movement: "Auto", price: 100, orderable: true },
    { id: 2, name: "Beta", brand: "Omega", category: "Prestige", reference: "B2", movement: "Manual", price: 200, orderable: false },
    { id: 3, name: "Gamma", brand: "Rolex", category: "Sport", reference: "C3", movement: "Auto", price: null, orderable: false }
  ];
  const originalOrder = sample.map(product => product.id);
  assert.deepEqual(Array.from(query.filterProducts(sample, { category: "Favoris", favorites: [3] }), p => p.id), [3]);
  assert.deepEqual(Array.from(query.filterProducts(sample, { availability: "orderable" }), p => p.id), [1]);
  assert.deepEqual(Array.from(query.filterProducts(sample, { query: "manual" }), p => p.id), [2]);
  assert.deepEqual(Array.from(query.filterProducts(sample, { brand: "Rolex", sort: "name" }), p => p.id), [1, 3]);
  assert.deepEqual(sample.map(product => product.id), originalOrder, "sorting must not mutate the source catalogue");
});

test("catalogue query preserves null-price ordering semantics", () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync("core/catalog-query.js", "utf8"), context);
  const sample = [
    { id: 1, name: "A", brand: "X", category: "Sport", reference: "1", movement: "Auto", price: null },
    { id: 2, name: "B", brand: "X", category: "Sport", reference: "2", movement: "Auto", price: 50 }
  ];
  assert.deepEqual(Array.from(context.window.TIME_LUX_CATALOG_QUERY.filterProducts(sample, { sort: "price-asc" }), p => p.id), [2, 1]);
});

test("checkout keeps verified orders and private quote requests on separate paths", () => {
  const events = fs.readFileSync("features/events.js", "utf8");
  const verifiedStart = events.indexOf("// Verified Checkout");
  const quoteStart = events.indexOf("// Private Quote / Reservation Cart Request");
  assert.ok(verifiedStart >= 0 && quoteStart > verifiedStart, "checkout sections must remain explicit");

  const verified = events.slice(verifiedStart, quoteStart);
  const quote = events.slice(quoteStart, events.indexOf("// Keyboard shortcuts", quoteStart));

  assert.match(verified, /orderable\s*===\s*true/, "server checkout must include only explicitly orderable products");
  assert.match(verified, /items:\s*verifiedItems\.map\(x\s*=>\s*\(\{\s*id:\s*x\.id,\s*qty:\s*x\.qty\s*\}\)\)/,
    "server payload must contain only validated product IDs and quantities");
  assert.match(quote, /orderable\s*!==\s*true/, "private quote flow must exclude verified-order products");
  assert.doesNotMatch(quote, /fetch\s*\(/, "private quote flow must not call the order API");
});

test("cart persistence rejects malformed, excessive and unknown product entries", () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync("core/catalog-state.js", "utf8"), context);
  const products = [{ id: 7 }, { id: 8 }];
  const storage = {
    "timelux-cart-v3": [
      { id: 7, qty: 2 },
      { id: 7, qty: 4 },
      { id: 8, qty: 0 },
      { id: 8, qty: 6 },
      { id: 999, qty: 1 },
      { id: "7", qty: 1 },
      null
    ]
  };
  const state = context.window.TIME_LUX_CATALOG_STATE.create(products, key => storage[key] || []);
  assert.deepEqual(Array.from(state.loadCart(), item => [item.id, item.qty]), [[7, 5]]);
});

test("URL policy rejects embedded credentials while preserving valid HTTPS and local assets", () => {
  const context = {
    URL,
    window: { localStorage: { getItem: () => null, setItem: () => {} } }
  };
  vm.runInNewContext(fs.readFileSync("core/persistence.js", "utf8"), context);
  const safeUrl = context.window.TIME_LUX_CORE.safeUrl;
  assert.equal(safeUrl("https://example.com/watch.jpg"), "https://example.com/watch.jpg");
  assert.equal(safeUrl("https://user:password@example.com/watch.jpg"), "");
  assert.equal(safeUrl("https://user@example.com/watch.jpg"), "");
  assert.equal(safeUrl("assets/studio/angle-01-front.webp", true), "assets/studio/angle-01-front.webp");
  assert.equal(safeUrl("javascript:alert(1)", true), "");
});

test("both enforced CSP policies permit every external catalogue image and gallery origin", () => {
  const headers = fs.readFileSync("_headers", "utf8");
  const html = fs.readFileSync("index.html", "utf8");
  const metaTag = html.match(/<meta[^>]+http-equiv=["']Content-Security-Policy["'][^>]*>/i)?.[0] ?? "";
  const metaPolicy = metaTag.match(/content=(["'])(.*?)\1/i)?.[2] ?? "";
  const headerPolicy = headers.match(/Content-Security-Policy:\s*([^\n]+)/i)?.[1] ?? "";
  assert.ok(metaPolicy, "index.html CSP meta policy must exist");
  assert.ok(headerPolicy, "_headers CSP response policy must exist");

  const origins = [...new Set(products.flatMap(product => [
    product.image,
    ...(Array.isArray(product.gallery) ? product.gallery : [])
  ]).filter(value => typeof value === "string" && /^https:\/\//i.test(value))
    .map(value => new URL(value).origin))];

  for (const [name, policy] of [["index.html", metaPolicy], ["_headers", headerPolicy]]) {
    const directive = policy.match(/(?:^|;\s*)img-src\s+([^;]+)/i);
    assert.ok(directive, name + " must define img-src");
    const allowed = new Set(directive[1].split(/\s+/));
    const blocked = origins.filter(origin => !allowed.has(origin));
    assert.deepEqual(blocked, [], name + " CSP blocks catalogue image origins");
  }
});


test("AI advisor scoring is deterministic, bounded and does not mutate catalogue data", () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync("ai-advisor.js", "utf8"), context);
  const before = JSON.stringify(products);
  const filters = { style: "any", budget: "any", occasion: "diving" };
  const first = context.window.TIME_LUX_AI.recommend(products, "Rolex diving under 15000 blue", filters, "en");
  const second = context.window.TIME_LUX_AI.recommend(products, "Rolex diving under 15000 blue", filters, "en");

  assert.equal(first.length, 4);
  assert.deepEqual(
    Array.from(first, item => [item.product.id, item.match, Array.from(item.reasons)]),
    Array.from(second, item => [item.product.id, item.match, Array.from(item.reasons)]),
    "identical preferences must produce identical ranked recommendations"
  );
  for (const item of first) {
    assert.ok(Number.isInteger(item.match) && item.match >= 48 && item.match <= 99);
    assert.ok(Array.isArray(item.reasons) && item.reasons.length > 0 && item.reasons.length <= 3);
  }
  assert.equal(JSON.stringify(products), before, "recommendation scoring must not mutate the catalogue");
});


test("delegated UI events are separated by responsibility and retain dispatch order", () => {
  const events = fs.readFileSync("features/events.js", "utf8");
  for (const handler of [
    "handleLanguageAndNavigationClick",
    "handleFavoriteClick",
    "handleCompareClick",
    "handleDetailClick",
    "handleAddToCartClick",
    "handleQuantityClick"
  ]) {
    assert.match(events, new RegExp("function " + handler + "\\("), handler + " should exist");
  }
  const dispatch = events.slice(events.indexOf("function handleDelegatedClick"), events.indexOf("function handleLanguageAndNavigationClick"));
  const order = [
    "handleLanguageAndNavigationClick",
    "handleFavoriteClick",
    "handleCompareClick",
    "handleDetailClick",
    "handleAddToCartClick",
    "handleQuantityClick"
  ];
  let previous = -1;
  for (const handler of order) {
    const position = dispatch.indexOf(handler);
    assert.ok(position > previous, handler + " dispatch order changed");
    previous = position;
  }
});


test("hero canvas pauses when hidden or outside the viewport and caps render resolution", () => {
  const hero = fs.readFileSync("features/hero.js", "utf8");
  const start = hero.indexOf("function initHeroCanvas()");
  const end = hero.indexOf("\n}", start) + 2;
  assert.ok(start >= 0 && end > start, "hero canvas initializer should exist");
  const implementation = hero.slice(start, end);
  assert.match(implementation, /document\.addEventListener\(["']visibilitychange["']/);
  assert.match(implementation, /document\.hidden/);
  assert.match(implementation, /cancelAnimationFrame\(rafId\)/);
  assert.match(implementation, /IntersectionObserver/);
  assert.match(implementation, /Math\.min\(window\.devicePixelRatio \|\| 1, 1\.5\)/);
});


test("product card tilt coalesces pointer updates and cancels stale frames on exit", () => {
  const catalogue = fs.readFileSync("features/catalogue.js", "utf8");
  const start = catalogue.indexOf("function attachTilt(card)");
  const end = catalogue.indexOf("\n}\n\n// Product Card", start) + 2;
  const implementation = catalogue.slice(start, end);
  assert.match(implementation, /let pointerX = 0/);
  assert.match(implementation, /let pointerY = 0/);
  assert.match(implementation, /if \(raf\) return/);
  assert.match(implementation, /cancelAnimationFrame\(raf\)/);
  assert.match(implementation, /addEventListener\("pointerleave", resetTilt\)/);
  assert.match(implementation, /addEventListener\("pointercancel", resetTilt\)/);
  assert.match(implementation, /Math\.max\(0, Math\.min\(1,/);
});

test("custom cursor animation runs only while the pointer is moving", () => {
  const app = fs.readFileSync("app.js", "utf8");
  const start = app.indexOf("// Custom Gold Cursor Halo");
  const end = app.indexOf("// Scroll Reveal", start);
  const cursor = app.slice(start, end);
  assert.match(cursor, /let cursorRaf = 0/);
  assert.match(cursor, /if \(!cursorRaf\) cursorRaf = requestAnimationFrame\(follow\)/);
  assert.match(cursor, /cursorRaf = 0/);
  assert.doesNotMatch(cursor, /\n {4}requestAnimationFrame\(follow\);\n {2}};/);
});


test("order gateway enforces the documented minimum rate-limit secret strength", () => {
  const gateway = fs.readFileSync("supabase/functions/create-order/index.ts", "utf8");
  assert.match(gateway, /TextEncoder\(\)\.encode\(rateLimitSecret\)\.length\s*<\s*32/);
  assert.match(gateway, /RATE_LIMIT_SECRET \(random 32\+ byte secret\)/);
});

test("Studio references use the optimized WebP files and remove duplicate JPEG aliases", () => {
  assert.equal(fs.existsSync("assets/editorial-calibre.jpg"), false);
  assert.equal(fs.existsSync("assets/hero-watch.jpg"), false);
  const index = fs.readFileSync("index.html", "utf8");
  const app = fs.readFileSync("app.js", "utf8");
  assert.ok(index.includes("assets/studio/angle-05-calibre.webp"));
  assert.ok(index.includes("assets/studio/angle-02-threequarter.webp"));
  assert.ok(app.includes("assets/studio/angle-02-threequarter.webp"));
  assert.equal(index.includes("assets/editorial-calibre.jpg"), false);
  assert.equal(index.includes("assets/hero-watch.jpg"), false);
  assert.equal((index + app).includes("assets/studio/angle-05-calibre.jpg"), false);
  assert.equal((index + app).includes("assets/studio/angle-02-threequarter.jpg"), false);
});

test("background clock and hero timers pause while the page is hidden and resume on return", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /function startClock\(\)/);
  assert.match(app, /function stopClock\(\)/);
  assert.match(app, /function startHeroRotation\(\)/);
  assert.match(app, /function stopHeroRotation\(\)/);
  assert.match(app, /document\.addEventListener\(["']visibilitychange["']/);
  const visibilityStart = app.indexOf('document.addEventListener("visibilitychange"');
  const visibilityEnd = app.indexOf("\nstartClock();", visibilityStart);
  const visibility = app.slice(visibilityStart, visibilityEnd);
  assert.match(visibility, /if \(document\.hidden\)/);
  assert.match(visibility, /stopClock\(\)/);
  assert.match(visibility, /stopHeroRotation\(\)/);
  assert.match(visibility, /startClock\(\)/);
  assert.match(visibility, /startHeroRotation\(\)/);
  assert.match(app, /if \(clockTimer \|\| document\.hidden\) return/);
  assert.match(app, /if \(reducedMotion \|\| heroTimer \|\| document\.hidden\) return/);
});


test("Supabase account module is loaded before bootstrap and initialized once", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const app = fs.readFileSync("app.js", "utf8");
  assert.ok(CLIENT_FILES.indexOf("features/auth.js") > CLIENT_FILES.indexOf("features/events.js"));
  assert.ok(CLIENT_FILES.indexOf("features/auth.js") < CLIENT_FILES.indexOf("app.js"));
  assert.match(app, /window\.TIME_LUX_AUTH\?\.init\(\)/);
  assert.equal((html.match(/id="account-open"/g) || []).length, 1);
  assert.equal((html.match(/id="admin-modal"/g) || []).length, 1);
});

test("account module never trusts client metadata for administrator privileges", () => {
  const auth = fs.readFileSync("features/auth.js", "utf8");
  const migration = fs.readFileSync("supabase/migrations/202701020008_auth_admin_roles.sql", "utf8");
  assert.match(auth, /admin_users\?select=user_id/);
  assert.match(auth, /isAdmin = Array\.isArray\(rows\)/);
  assert.doesNotMatch(auth, /user_metadata|app_metadata|role\s*===\s*["']admin/i);
  assert.match(auth, /sessionStorage/);
  assert.match(migration, /alter table public\.admin_users enable row level security/i);
  assert.match(migration, /using \(user_id = \(select auth\.uid\(\)\)\)/i);
  assert.match(migration, /grant update \(status\) on public\.orders to authenticated/i);
  assert.match(migration, /Admins can read customer orders/);
  assert.match(migration, /Admins can read order items/);
  assert.match(migration, /revoke all on table public\.admin_users from public, anon, authenticated/i);
});

test("ordinary users cannot self-promote or directly access customer orders", () => {
  const migration = fs.readFileSync("supabase/migrations/202701020008_auth_admin_roles.sql", "utf8");
  assert.doesNotMatch(migration, /grant\s+(?:insert|update|delete|all)\s+on\s+(?:table\s+)?public\.admin_users\s+to\s+(?:anon|authenticated)/i);
  assert.match(migration, /using \(\(select public\.is_time_lux_admin\(\)\)\)/i);
  assert.match(migration, /with check \(\(select public\.is_time_lux_admin\(\)\)\)/i);
});

test("the single browser bundle and isolated Wasmer package are generated", () => {
  const bundle = fs.readFileSync("app.min.js", "utf8");
  assert.ok(bundle.length > 10000 && bundle.length < 350000, "unexpected browser bundle size");
  assert.equal(fs.readFileSync("public/index.html", "utf8"), fs.readFileSync("index.html", "utf8"));
  assert.equal(fs.readFileSync("public/app.min.js", "utf8"), bundle);
  assert.equal(fs.existsSync("public/supabase"), false, "database files must not be web-accessible");
  assert.equal(fs.existsSync("public/.github"), false, "repository metadata must not be web-accessible");
});

test("Turnstile is loaded only when verified checkout opens", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const events = fs.readFileSync("features/events.js", "utf8");
  assert.equal(html.includes("https://challenges.cloudflare.com/turnstile/v0/api.js"), false);
  assert.ok(events.includes("function loadTurnstile()"));
  assert.ok(events.includes("await loadTurnstile()"));
});

test("Wasmer manifest mounts only the generated public directory", () => {
  const manifest = fs.readFileSync("wasmer.toml", "utf8");
  const config = fs.readFileSync("settings/config.toml", "utf8");
  assert.ok(manifest.includes('"/public" = "public"'));
  assert.ok(manifest.includes('"/settings" = "settings"'));
  assert.ok(manifest.includes("wasmer/static-web-server:webserver"));
  assert.ok(config.includes('root = "/public"'));
});

test("Wasmer publishes only WebP Studio images, not the heavy JPEG originals", () => {
  const studioDir = "public/assets/studio";
  const entries = fs.readdirSync(studioDir);
  assert.equal(entries.length, 10);
  assert.ok(entries.every(file => file.endsWith(".webp")));
});

test("locale modules provide matching French and English dictionaries", () => {
  const localeContext = { window: {} };
  for (const file of ["i18n/index.js", "i18n/fr.js", "i18n/en.js"]) {
    vm.runInNewContext(fs.readFileSync(file, "utf8"), localeContext);
  }
  assert.ok(localeContext.window.TIME_LUX_I18N.fr);
  assert.ok(localeContext.window.TIME_LUX_I18N.en);
  assert.deepEqual(Object.keys(localeContext.window.TIME_LUX_I18N.fr).sort(), Object.keys(localeContext.window.TIME_LUX_I18N.en).sort());
});

test("the long catalogue and locale monoliths are replaced by role-based source modules", () => {
  assert.equal(fs.existsSync("data/watches.js"), false);
  assert.equal(fs.existsSync("i18n.js"), false);
  assert.ok(fs.readdirSync("data/catalog/brands").filter(file => file.endsWith(".js")).length === 16);
  assert.ok(fs.existsSync("data/studio.js"));
});

test("build dependencies are pinned and only Sharp's reviewed install script is allowed", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.equal(pkg.devDependencies.sharp, "0.33.5");
  assert.equal(pkg.devDependencies.terser, "5.39.0");
  assert.equal(pkg.allowScripts["sharp@0.33.5"], true);
});

test("Wasmer Edge app config points to the existing TIME LUX package", () => {
  const app = fs.readFileSync("app.yaml", "utf8");
  assert.ok(app.includes("kind: wasmer.io/App.v0"));
  assert.ok(app.includes("owner: tizraouichakib93-bit"));
  assert.ok(app.includes("name: time-lux"));
  assert.ok(app.includes("package: ."));
});
