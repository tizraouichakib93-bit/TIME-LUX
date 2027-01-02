import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
test("administrator authentication uses Supabase Auth and tab-scoped session storage",()=>{
 const js=fs.readFileSync("features/admin-auth.js","utf8");
 assert.match(js,/auth\/v1\/token\?grant_type=password/);
 assert.match(js,/sessionStorage/);
 assert.doesNotMatch(js,/localStorage|service_role|serviceRole|SUPABASE_SERVICE_ROLE/);
 assert.match(js,/admin_users\?select=user_id/);
 assert.match(js,/orders\?select=/);
});
test("administrator database access is explicitly allow-listed and RLS-protected",()=>{
 const sql=fs.readFileSync("supabase/migrations/202701020008_admin_auth.sql","utf8");
 assert.match(sql,/enable row level security/i);
 assert.match(sql,/references auth\.users\(id\) on delete cascade/i);
 assert.match(sql,/create policy "Admins can read orders"/i);
 assert.match(sql,/create policy "Admins can read order items"/i);
 assert.match(sql,/is_timelux_admin/);
 assert.match(sql,/revoke all on table public\.orders,public\.order_items from anon,authenticated/i);
 assert.doesNotMatch(sql,/grant\s+(?:insert|update|delete)/i);
});
test("admin UI is loaded before the existing app bootstrap",()=>{
 const html=fs.readFileSync("index.html","utf8");
 assert.match(html,/id="auth-open"/);assert.match(html,/id="auth-modal"/);
 assert.ok(html.indexOf('src="features/admin-auth.js')<html.indexOf('src="app.js'));
});
