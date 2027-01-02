import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = path => fs.readFileSync(path, "utf8");

test("third-party Turnstile is loaded on demand, not on every page view", () => {
  const html = read("index.html");
  const events = read("features/events.js");
  assert.doesNotMatch(html, /<script[^>]+src=["']https:\/\/challenges\.cloudflare\.com\/turnstile/);
  assert.match(html, /Turnstile is loaded on demand/);
  assert.match(events, /function loadTurnstileApi\(\)/);
  assert.match(events, /script\.src = "https:\/\/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js\?render=explicit"/);
  assert.match(events, /if \(!dbReady \|\| !dbConfig\.turnstileSiteKey\)/);
  assert.match(events, /await loadTurnstileApi\(\)/);
});

test("first-party modules ship as one deferred production bundle", () => {
  const html = read("index.html");
  const scripts = [...html.matchAll(/<script src="([^"]+)"([^>]*)><\\/script>/g)];
  assert.equal(scripts.length, 1, "one first-party request should replace individual module requests");
  assert.match(scripts[0][1], /^assets\\/app\\.bundle\\.js/);
  assert.match(scripts[0][2], /\\bdefer\\b/);
  const builder = read("scripts/build-bundle.mjs");
  assert.ok(builder.indexOf('"supabase-config.js"') < builder.indexOf('"features/auth.js"'));
  assert.ok(builder.indexOf('"features/auth.js"') < builder.indexOf('"app.js"'));
});

test("non-critical application images default to lazy loading", () => {
  const app = read("app.js");
  const html = read("index.html");
  assert.match(app, /loading: "lazy", referrerpolicy: "no-referrer"/);
  assert.match(html, /id="hero-img"[^>]*fetchpriority="high"/);
  assert.match(html, /id="studio-featured-img"[^>]*loading="lazy"/);
});

test("repository includes the requested explicit open-source license", () => {
  const license = read("LICENSE");
  assert.match(license, /MIT License/);
  assert.match(license, /Permission is hereby granted, free of charge/);
});
