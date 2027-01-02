import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = path => fs.readFileSync(path, "utf8");

test("account and admin UI are wired without changing storefront bootstrap order", () => {
  const html = read("index.html"), app = read("app.js");
  assert.match(html, /id="account-open"/);
  assert.match(html, /id="account-login-form"/);
  assert.match(html, /id="account-signup-form"/);
  assert.match(html, /id="admin-modal"/);
  assert.match(html, /src="assets\\/app\\.bundle\\.js/);
  const bundleSources = read("scripts/build-bundle.mjs");
  assert.ok(bundleSources.indexOf('"supabase-config.js"') < bundleSources.indexOf('"features/auth.js"'));
  assert.ok(bundleSources.indexOf('"features/auth.js"') < bundleSources.indexOf('"app.js"'));
  assert.match(app, /window\.TIME_LUX_AUTH\?\.init\(\)/);
});

test("browser authentication never trusts client metadata or stores sessions persistently", () => {
  const auth = read("features/auth.js");
  assert.match(auth, /authRequest\("token\?grant_type=password"/);
  assert.match(auth, /authRequest\("signup"/);
  assert.match(auth, /sessionStorage/);
  assert.doesNotMatch(auth, /localStorage|service_role|serviceRole|SUPABASE_SERVICE_ROLE/);
  assert.doesNotMatch(auth, /user_metadata|app_metadata/);
  assert.doesNotMatch(auth, /error\\.description/, "raw provider error details must not be retained");
  assert.doesNotMatch(auth, /innerHTML|insertAdjacentHTML/);
  assert.match(auth, /admin_users\?select=user_id/);
  assert.match(auth, /if \(!isAdmin\) return/);
  assert.match(auth, /async function resolveRoleSafely\(\)/);
  assert.equal((auth.match(/await resolveRoleSafely\(\)/g) || []).length, 2,
    "signup and sign-in must remain successful when the supplementary admin lookup fails");
  assert.match(auth, /function authFailureMessage\(error, action\)/,
    "provider errors must be mapped to safe, actionable user messages");
  assert.match(auth, /code === "invalid_credentials"/);
  assert.match(auth, /code === "email_not_confirmed"/);
  assert.match(auth, /status === 429/);
  assert.match(auth, /authFailureMessage\(error, "login"\)/);
  assert.match(auth, /authFailureMessage\(error, "signup"\)/);
  assert.doesNotMatch(auth, /message\(output, "Création impossible" \+ code \+ " : " \+ detail/,
    "raw provider descriptions must not be exposed to visitors");
});

test("database grants administrator access through an explicit UUID allow-list and RLS", () => {
  const sql = read("supabase/migrations/202701020008_auth_admin_roles.sql");
  assert.match(sql, /create table if not exists public\.admin_users/i);
  assert.match(sql, /references auth\.users\(id\) on delete cascade/i);
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /create policy "Users can read their own admin membership"/i);
  assert.match(sql, /create policy "Admins can read customer orders"/i);
  assert.match(sql, /create policy "Admins can update order status"/i);
  assert.match(sql, /create policy "Admins can read order items"/i);
  assert.match(sql, /grant update \(status\) on public\.orders to authenticated/i);
  assert.doesNotMatch(sql, /grant\s+(?:insert|delete)\s+on\s+public\.orders/i);
});
