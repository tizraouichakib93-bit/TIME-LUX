# TIME LUX security policy (Preview — main untouched)

## Controls in the repository
- **Fixed malformed CSP meta tag** in `index.html` (missing closing quote after `media-src 'self'`).
- **Strict CSP without `'unsafe-inline'` in `style-src` or `script-src`**, synchronized between `index.html` and `_headers`.
- **`img-src` allowlist pruned & synced** strictly to verified HTTP 200 HTTPS hosts plus `'self' data:` (added the 5 missing page-3 CDN origins; removed dead 403/404/timeout hosts).
- **Zero DOM XSS sinks**: `app.js` uses only `document.createElement()`, `append()`, `replaceChildren()`, and `textContent`. No `innerHTML` or `insertAdjacentHTML`.
- **URL validation**: `safeUrl()` enforces `https:` for external links/images and strict relative `assets/` paths (blocking `..` traversal, `javascript:`, and `data:text/html`). External links carry `rel="noopener noreferrer"`.
- **Supabase RLS & server-only RPC**: `orders`, `order_items`, and `order_rate_limits` are locked down with RLS. Only `service_role` may execute `place_order` and `consume_order_rate_limit`.
- **Hardened `create-order` Edge Function**:
  - Rejects ASCII control characters in customer fields.
  - Enforces exact `ALLOWED_ORIGIN` and `ALLOWED_HOSTNAME` (Cloudflare Turnstile `siteverify`).
  - **Salted HMAC-SHA256 IP hashing** (`RATE_LIMIT_SECRET`, ≥ 16 chars) instead of unsalted SHA-256 to defeat offline IPv4 rainbow-table reversal.
  - Unified CORS/response header builder with `X-Content-Type-Options: nosniff` and `Cache-Control: no-store`.
- **Migration 007** (`202612310007_rate_limit_cleanup_and_controls.sql`): adds an index on `window_started_at` and opportunistic bounded TTL cleanup (`> 24h`, limit 200 rows) to prevent unbounded table growth.
- **Response headers in `_headers`**: HSTS (`max-age=31536000`), CSP (`frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`.
- **Client-side fail-closed cart & checkout**: `loadCart()` validates integer IDs, orderability (`orderable === true`), finite positive prices, and caps qty at 5. Unconfigured Supabase/Turnstile keys keep checkout safely disabled.

## Required production deployment steps
1. Apply SQL migrations `001` → `007` in exact chronological order.
2. Deploy `supabase/functions/create-order` and set secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `ALLOWED_ORIGIN`, `ALLOWED_HOSTNAME`, and `RATE_LIMIT_SECRET` (random 32+ bytes).
3. Configure only public `anonKey` and public `turnstileSiteKey` in `supabase-config.js`.
4. Serve via a host/proxy honoring `_headers` (e.g., Cloudflare Pages) because static GitHub Pages ignores `_headers`.
5. Confirm trusted proxy overwrites `cf-connecting-ip` / `x-real-ip` before relying on IP rate limiting.
6. Verify live response headers with `curl -I https://<host>/` and run Supabase Security Advisor + GitHub Secret Scanning / Push Protection / Dependabot / MFA.
7. Integrate Visa/Mastercard/PayPal strictly via certified server-side payment APIs with signed webhooks. Never collect card numbers or CVV in this site.
