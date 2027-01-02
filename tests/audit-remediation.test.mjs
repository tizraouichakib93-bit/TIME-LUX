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

test("first-party scripts are deferred in dependency order", () => {
  const html = read("index.html");
  const scripts = [...html.matchAll(/<script src="([^"]+)"([^>]*)><\/script>/g)];
  assert.ok(scripts.length >= 10, "expected the established feature modules to remain loaded");
  for (const [, src, attrs] of scripts) {
    assert.match(attrs, /\bdefer\b/, src + " must not block HTML parsing");
  }
  const paths = scripts.map(([, src]) => src.split("?")[0]);
  assert.ok(paths.indexOf("supabase-config.js") < paths.indexOf("features/auth.js"));
  assert.ok(paths.indexOf("features/auth.js") < paths.indexOf("app.js"));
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
