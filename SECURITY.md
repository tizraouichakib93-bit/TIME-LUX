# TIME LUX security policy

## Controls in the repository
- Supabase RLS is enabled for products, orders and order items.
- Browser roles can read active catalogue rows only; direct browser access to customer orders and order items is revoked.
- Order creation is restricted to the `place_order` RPC. It validates JSON shape and size, customer fields, email format, duplicate items, quantity, active products and server-side prices.
- The RPC uses a fixed search path and short statement/lock timeouts.
- The browser cart validates stored data before rendering, caps quantities, and does not expose raw database errors to visitors.
- The browser sends only the public Supabase anon/publishable key. Never place a service-role or secret key in frontend files.
- A restrictive Content Security Policy and a strict referrer policy are set in the HTML. GitHub Pages does not allow custom response headers.

## Required deployment actions
1. Review and apply migrations `202612290001_timelux.sql`, `202612290002_verified_catalogue.sql`, `202612290003_disable_legacy_demo_products.sql`, then `202612290004_security_hardening.sql` in that order. A GitHub commit does not apply SQL to Supabase.
2. Configure a server-side Edge Function with CAPTCHA/bot checks and rate limiting before exposing anonymous order submission. The public RPC can otherwise be spammed.
3. In Supabase, enable backups/PITR where available, review database and API logs, restrict dashboard access, enable MFA, and rotate any key that may have been exposed.
4. In GitHub repository Settings, enable Secret scanning and Push protection (if available), Dependabot alerts and security updates, and require MFA for maintainers. Review branch protection/rulesets and require successful checks before merging.
5. Keep GitHub Actions permissions minimal. Review third-party workflow actions and dependency alerts.
6. Integrate Visa/PayPal only through a trusted server-side payment flow with verified signed webhooks. Never collect or store card numbers or CVV in this static site.

## Platform limitations
GitHub Pages is static hosting: it cannot protect server secrets, provide an application firewall, rate-limit requests, or set custom HTTP security headers. HTML CSP is defense-in-depth only. The `frame-ancestors` directive is intentionally not claimed as enforced from a meta tag. A public Supabase anon/publishable key is designed to be visible; RLS, grants and server-side validation provide the security boundary.

## Incident response
If a secret key is committed, revoke/rotate it immediately in the provider dashboard, inspect logs, remove it from current files and history as appropriate, and verify no other credentials were exposed. Never share service-role keys, passwords, private tokens or payment-card data in chat or source control.
