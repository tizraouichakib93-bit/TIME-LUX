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
- The repository keeps `_headers` as a fallback for compatible hosts. The Wasmer deployment is explicitly wired by `wasmer.toml`: it mounts only `public/` as the served root and mounts `settings/` separately. `settings/config.toml` configures HSTS (`max-age=31536000`), CSP with `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin` and `X-Permitted-Cross-Domain-Policies: none`. CI validates the manifest-to-config wiring; the live HTTPS response must still be checked after deploying this Wasmer package.

## Required deployment actions
1. Apply migrations 001, 002, 003, 004, 005, 006, 007, then 008 (`202701020008_auth_admin_roles.sql`) in that order. Migration 006 is required for the database-backed per-IP rate limiter. A GitHub commit does not apply SQL to Supabase.
2. Deploy supabase/functions/create-order as the Supabase Edge Function named create-order.
3. Configure Edge Function secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, TURNSTILE_SECRET_KEY, ALLOWED_ORIGIN (the exact production origin), and ALLOWED_HOSTNAME (the exact host returned by Turnstile, e.g. time-lux.wasmer.app). Never expose SUPABASE_SERVICE_ROLE_KEY to the browser. Confirm that the edge platform supplies a trusted client-IP header; do not rely on a client-controlled X-Forwarded-For value unless a trusted proxy overwrites it.
4. Set the public Cloudflare Turnstile site key in supabase-config.js. The checkout is wired to the Edge Function and fails closed when the public site key or Supabase public key is missing. Test the challenge on the deployed Wasmer origin before enabling orders.
5. Test that anon/authenticated cannot execute place_order, read orders, or insert order rows. Test valid and invalid CAPTCHA, wrong Origin, malformed payload, oversized request and duplicate submission.
6. In Supabase, enable backups/PITR where available, review database and API logs, restrict dashboard access, enable MFA, and rotate any key that may have been exposed.
7. In GitHub repository Settings, enable Secret scanning and Push protection (if available), Dependabot alerts and security updates, MFA for maintainers, and branch rules requiring successful checks.
8. Integrate Visa/PayPal only through a trusted server-side payment flow with verified signed webhooks. Never collect or store card numbers or CVV in this static site.

## Platform limitations

GitHub Pages is static hosting and ignores `_headers`; it is not the production deployment target for this configuration. The production package is built into an isolated `public/` directory and served by Wasmer Static Web Server using `wasmer.toml` and `settings/config.toml`. The Wasmer server can emit the configured response headers, but a repository change alone does not prove the running deployment has been updated. Deploy the package using the manifest, then verify the live response with `curl -I https://time-lux.wasmer.app/` and the production security smoke test. Do not mark the five header findings fixed until the live HTTPS response contains all expected headers. HSTS is configured for one year without `includeSubDomains` because every subdomain must be confirmed HTTPS-only before enabling that directive. A public Supabase anon/publishable key is designed to be visible; RLS, grants and server-side validation provide the security boundary.
## Incident response
If a secret key is committed, revoke/rotate it immediately in the provider dashboard, inspect logs, remove it from current files and history as appropriate, and verify no other credentials were exposed. Never share service-role keys, passwords, private tokens or payment-card data in chat or source control.


## Supabase authentication and administrator access

- Browser authentication uses the Supabase Auth endpoints with the public anon/publishable key only.
- The access and refresh tokens are held in `sessionStorage` and are cleared on sign-out. The browser never receives the service-role key.
- Admin membership is stored in `public.admin_users`, whose RLS policy exposes only the signed-in user's own membership row. Clients cannot insert, update or delete membership rows.
- The `is_time_lux_admin()` function is SECURITY DEFINER with a fixed search path. Admin order policies use this database check; the UI's hidden Admin button is not an authorization boundary.
- Admins receive read access to orders and order items and update permission only for `orders.status`. Ordinary users receive no such access.
- Do not provision Admin until the intended Supabase Auth account has been created and its email confirmed. Apply migration 008 before enabling the feature.
