# TIME LUX — Security review and remediation plan

**Baseline:** repository review of the production branch.  
**Reference standard:** OWASP Application Security Verification Standard (ASVS) 5.0.0.  
**Scope:** static frontend, browser storage, Supabase access control, order creation, CI/CD and hosting boundaries.

## Findings

| Priority | Finding | Remediation status |
|---|---|---|
| Critical | Anonymous browser clients could execute the SECURITY DEFINER order RPC directly and generate spam orders. | New migration 202612290005_server_only_order_rpc.sql revokes execution from PUBLIC/anon/authenticated and grants it only to service_role. |
| High | Order creation needs a server-side abuse-control boundary. | Added supabase/functions/create-order/index.ts, which validates origin, request size, payload shape and Cloudflare Turnstile before using the server-only key. Deployment and secret configuration remain required. |
| High | Supabase migration files in GitHub do not automatically change the live database. | Explicit migration order and deployment checklist documented. |
| High | GitHub Pages cannot set HTTP response headers, provide a WAF, or rate-limit application requests. | Documented hosting boundary; use a reverse proxy/CDN or server-capable host for production security headers and edge rate limits. |
| Medium | Browser cart data is untrusted. | Existing cart parser validates IDs and quantities, limits quantity to five and tolerates unavailable local storage. |
| Medium | Customer order data must not be publicly readable. | Existing hardening migration enables RLS and revokes browser access to order tables. |
| Medium | CI security checks are limited and do not prove runtime configuration. | Existing CodeQL and repository checks retained; external configuration remains a manual verification item. |

## Important deployment steps

1. Run migrations 001–004 in their documented order, then run 005.
2. Deploy the create-order Edge Function.
3. Configure Edge Function secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, TURNSTILE_SECRET_KEY, and exact ALLOWED_ORIGIN.
4. Configure a Turnstile site key in the frontend and connect checkout to the Edge Function. Until this is configured, do not enable live order intake.
5. Test that anon/authenticated cannot execute place_order, read orders, or insert order rows; test that the Edge Function can create a valid order and rejects missing/invalid CAPTCHA.
6. Enable GitHub secret scanning, push protection, Dependabot alerts/security updates, MFA and branch rules in repository settings.
7. Run Supabase Security Advisor and review RLS, database grants, exposed schemas, backups and logs.

## Limits of this review

This repository review cannot inspect the live Supabase dashboard, confirm which SQL migrations have been applied, inspect account security settings, or certify a numeric scanner grade. The previously reported 75% score cannot be recalculated without the professor's rubric or the scanner report. Do not claim the site is fully secure or production-ready until the deployment steps and tests above pass.
