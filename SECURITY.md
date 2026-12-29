# TIME LUX security policy

## Controls added to the codebase
- Public roles can read only active catalogue rows.
- Browser roles cannot directly read or mutate orders, order items, or products.
- The only public write path is the place_order RPC, with JSON size/shape, field length, email, item-count, duplicate-item, quantity, availability and server-side price validation.
- The RPC uses a fixed search path and short statement/lock timeouts.
- Never put a Supabase service-role or secret key in browser code. Only the public anon/publishable key belongs in supabase-config.js.
- Browser Content Security Policy and privacy directives are applied.
- GitHub Actions checks security invariants.

## Required actions in provider dashboards
1. Apply Supabase migrations 001 through 004 in order. Migration 004 is not applied automatically by a GitHub commit.
2. Configure CAPTCHA or another abuse-control/rate-limit layer in a server-side Edge Function before accepting public orders at scale. Anonymous RPC submission can still be abused for spam.
3. Enable database backups/PITR, review logs, rotate exposed keys, and use least-privilege admin accounts with MFA.
4. Enable GitHub secret scanning, push protection, Dependabot alerts/security updates, and require MFA for maintainers.
5. Integrate payments only server-side with signed webhooks. Never collect card numbers or CVV in this static site.

## Platform limitations
GitHub Pages does not provide configurable response headers. The HTML CSP is defense-in-depth, not a substitute for HTTP response headers, WAF, bot protection, or an authenticated backend. A public Supabase anon key is designed to be visible; security comes from RLS and grants, not hiding the key.

## Incident response
If a secret key is committed, revoke/rotate it immediately in the provider dashboard, inspect logs, remove it from current files and history as appropriate, and verify no other credentials were exposed. Never share service-role keys, passwords, or card data in chat or source control.
