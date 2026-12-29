# TIME LUX security policy

## Controls in the repository
- Supabase RLS is enabled for products, orders and order items.
- Browser roles can read active catalogue rows only; direct browser access to customer orders and order items is revoked.
- Order creation validation checks JSON shape and size, customer fields, email format, duplicate items, quantity, active products and server-side prices.
- Migration 005 closes the anonymous RPC path: only the Supabase service_role may execute place_order. Migration 006 adds an atomic limit of five accepted order attempts per hashed IP address per 15-minute window.
- A server-side create-order Edge Function is provided. It checks the exact allowed origin, request size, payload shape and Cloudflare Turnstile before invoking the RPC with a server-only key.
- The browser cart validates stored data before rendering, caps quantities, and does not expose raw database errors to visitors.
- The browser must contain only the public Supabase anon/publishable key. Never put a service-role or secret key in frontend files.
- The storefront avoids parsing dynamic strings as HTML: catalogue cards, cart lines and specification rows are built with document.createElement(), append() and textContent. No innerHTML or insertAdjacentHTML sink is used for application data.
- The HTML includes a Content Security Policy and `strict-origin-when-cross-origin` referrer meta policy as browser-level fallbacks.
- The repository root contains `_headers` with the intended production response headers: HSTS, CSP with `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy`. These are applied by Cloudflare Pages, not by GitHub Pages.

## Required deployment actions
1. Apply migrations 001, 002, 003, 004, 005, then 006 in that order. Migration 006 is required for the database-backed per-IP rate limiter. A GitHub commit does not apply SQL to Supabase.
2. Deploy supabase/functions/create-order as the Supabase Edge Function named create-order.
3. Configure Edge Function secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, TURNSTILE_SECRET_KEY, ALLOWED_ORIGIN (the exact production origin), and ALLOWED_HOSTNAME (the exact host returned by Turnstile, e.g. tizraouichakib93-bit.github.io). Never expose SUPABASE_SERVICE_ROLE_KEY to the browser. Confirm that the edge platform supplies a trusted client-IP header; do not rely on a client-controlled X-Forwarded-For value unless a trusted proxy overwrites it.
4. Set the public Cloudflare Turnstile site key in supabase-config.js. The checkout is wired to the Edge Function and fails closed when the public site key or Supabase public key is missing. Test the challenge on the deployed Pages origin before enabling orders.
5. Test that anon/authenticated cannot execute place_order, read orders, or insert order rows. Test valid and invalid CAPTCHA, wrong Origin, malformed payload, oversized request and duplicate submission.
6. In Supabase, enable backups/PITR where available, review database and API logs, restrict dashboard access, enable MFA, and rotate any key that may have been exposed.
7. In GitHub repository Settings, enable Secret scanning and Push protection (if available), Dependabot alerts and security updates, MFA for maintainers, and branch rules requiring successful checks.
8. Integrate Visa/PayPal only through a trusted server-side payment flow with verified signed webhooks. Never collect or store card numbers or CVV in this static site.

## Platform limitations
GitHub Pages is static hosting: it cannot protect server secrets, provide an application firewall, rate-limit requests, or set custom HTTP security headers. It ignores `_headers`; therefore the five response-header findings cannot be marked fixed while the site is served directly from GitHub Pages. The HTML CSP is only a partial fallback: `frame-ancestors` is not enforced from a meta tag, and meta tags cannot set HSTS, `X-Content-Type-Options`, or `X-Frame-Options`. To activate all five headers, connect this repository to Cloudflare Pages (or another host/proxy that supports response headers), ensure `_headers` is included in the published output, and serve the production domain through that host. Verify the live response with `curl -I https://<production-host>/` and a security-header scanner before declaring the findings resolved. HSTS is configured for one year without `includeSubDomains` because that directive must not be enabled until every subdomain is confirmed HTTPS-only. A public Supabase anon/publishable key is designed to be visible; RLS, grants and server-side validation provide the security boundary.

## Incident response
If a secret key is committed, revoke/rotate it immediately in the provider dashboard, inspect logs, remove it from current files and history as appropriate, and verify no other credentials were exposed. Never share service-role keys, passwords, private tokens or payment-card data in chat or source control.
