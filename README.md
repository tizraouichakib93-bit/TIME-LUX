# TIME LUX

**Le temps a du style.** TIME LUX est une vitrine horlogère responsive, avec catalogue, fiches détaillées, panier local et passerelle de demandes de commande via Supabase.

- **Production:** https://tizraouichakib93-bit.github.io/TIME-LUX/
- **Repository:** https://github.com/tizraouichakib93-bit/TIME-LUX
- **Production branch:** `main`
- **Currency:** EUR (€)

> **Project status:** this is a security-focused incremental refactor. Catalogue, cart persistence and checkout transport are now separated into explicit modules with unit tests. The legacy DOM composition in `app.js` is being migrated incrementally; the whole application is not yet a complete Clean Architecture implementation or security certification.

## Features

- Responsive storefront and horology catalogue.
- Search, brand/category filters, sorting, pagination and product details.
- Browser cart with defensive parsing and quantity limits.
- Checkout requests through a Supabase Edge Function.
- Server-side validation, Cloudflare Turnstile, database-side price lookup and order rate limiting.
- GitHub Actions quality checks, CodeQL analysis and GitHub Pages deployment workflow.

The current catalogue contains 30 editorial product records across 10 brands. Prices and availability are not uniformly verified. Only records explicitly marked `orderable: true` may enter checkout; the database recalculates every final price. Remote image links are not locally hosted assets and may require licensing review.

## Technology

- HTML5, CSS3 and native JavaScript ES modules.
- Node.js built-in test runner (no runtime npm dependencies).
- Supabase PostgreSQL and Edge Functions (Deno).
- Cloudflare Turnstile.
- GitHub Actions and GitHub Pages.

## Architecture

```text
TIME-LUX/
├── index.html
├── app.js                         # Legacy presentation composition; migration in progress
├── styles.css
├── supabase-config.js             # Public browser configuration only
├── src/
│   ├── domain/
│   │   ├── catalog/products.js    # Catalogue data
│   │   ├── cart/cart-policy.js    # Pure cart invariants
│   │   └── order/order-policy.js  # Pure order input validation
│   ├── application/checkout/
│   │   └── submit-order.js        # Checkout use case
│   └── infrastructure/
│       ├── browser/cart-storage.js
│       └── http/order-gateway.js
│   └── presentation/checkout/checkout-controller.js
├── tests/                          # Node built-in unit tests
├── scripts/
├── supabase/
│   ├── functions/create-order/index.ts
│   └── migrations/
└── .github/
    ├── ISSUE_TEMPLATE/
    ├── PULL_REQUEST_TEMPLATE.md
    └── workflows/
```

### Layer responsibilities

- **Domain:** pure policies and catalogue data; no DOM, network, browser storage or Supabase dependencies.
- **Application:** use cases coordinate domain rules with gateway interfaces.
- **Infrastructure:** browser storage and HTTP adapters implement external boundaries.
- **Presentation:** the checkout form lifecycle is isolated in a presentation controller; catalogue rendering and remaining event handlers are still in `app.js` and will be migrated next.
- **Backend:** the Edge Function is the public order boundary; PostgreSQL owns authoritative prices, persistence and access control.

### SOLID / Clean Architecture direction

- **SRP:** catalogue, cart rules, order validation, storage and HTTP transport are separate responsibilities.
- **OCP:** replace adapters without rewriting domain policies.
- **LSP / ISP:** keep future repository/gateway contracts narrow and substitutable.
- **DIP:** application code receives the gateway as a dependency; domain code stays framework-independent.
- **Dependency rule:** dependencies point inward; domain modules must never import browser APIs, network clients or UI code.

This is an incremental migration to reduce the risk of replacing the live storefront in one change. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Requirements and local setup

- Node.js 20+ (CI uses Node 24).
- Python 3 for the static local server.
- Supabase CLI and Deno only when changing/deploying backend functions.

```bash
git clone https://github.com/tizraouichakib93-bit/TIME-LUX.git
cd TIME-LUX
npm test
npm run check
python -m http.server 8000
```

Open `http://localhost:8000`. Do not open `index.html` through `file://`; ES modules require an HTTP server.

## Configuration

### Browser-safe values in `supabase-config.js`

| Property | Purpose | Secret? |
|---|---|---|
| `url` | Supabase project URL | No |
| `anonKey` | anon/publishable key | No; RLS remains mandatory |
| `turnstileSiteKey` | Turnstile site key | No |

Never place `service_role`, secret API keys, database passwords or private signing keys in browser code.

### Supabase Edge Function secrets

Set these in the Supabase Function secret store, never in Git:

| Secret | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only database access |
| `TURNSTILE_SECRET_KEY` | CAPTCHA verification |
| `ALLOWED_ORIGIN` | Exact production origin including scheme |
| `ALLOWED_HOSTNAME` | Exact hostname expected from Turnstile |

Example (use real values only in the secure secret store):

```bash
supabase secrets set SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... TURNSTILE_SECRET_KEY=... ALLOWED_ORIGIN=... ALLOWED_HOSTNAME=...
```

## Database migrations

Review and apply migrations in order:

1. `202612290001_timelux.sql`
2. `202612290002_verified_catalogue.sql`
3. `202612290003_disable_legacy_demo_products.sql`
4. `202612290004_security_hardening.sql`
5. `202612290005_server_only_order_rpc.sql`
6. `202612290006_order_rate_limit.sql`

Files in GitHub do not prove that migrations have been applied to the live database. Verify schema, RLS policies, grants and function privileges in Supabase before accepting orders.

## Tests and CI

```bash
npm test
npm run check
npm run audit:catalogue
npm run check:headers
```

- Unit tests cover cart normalization, invalid stored data, order validation and HTTP gateway behavior.
- CI checks JavaScript syntax, Deno types, catalogue safeguards, security invariants and header configuration.
- CodeQL performs static analysis; Dependabot checks GitHub Actions dependencies.
- The Pages workflow publishes only the static frontend and required modules from `main`.

Passing static checks is not a penetration test, accessibility audit, live database verification or payment certification.

## Security model

- The browser contains public configuration only.
- The Edge Function checks method, exact origin, body size, payload shape, Turnstile token and hostname.
- The Edge Function uses server-side credentials to call the database.
- PostgreSQL validates customer data and product IDs/quantities, reads authoritative prices, applies RLS and rate-limits requests.
- Cart state is untrusted and is revalidated on load and at the server boundary.
- Browser-facing errors are generic; sensitive details must stay in protected logs.

Read [SECURITY.md](SECURITY.md) and [SECURITY-REVIEW.md](SECURITY-REVIEW.md) before deployment.

## Hosting and response headers

The repository includes a `_headers` file for hosts that support that convention. GitHub Pages does **not** apply it as HTTP response headers. HSTS, CSP `frame-ancestors`, clickjacking protection and other response headers must be enforced by a compatible CDN/proxy/host and verified against the live response.

## Payments

Visa and PayPal are **not active**. The current flow records an order request only; it does not charge a card or transfer money. Do not collect card numbers or CVV in this website. Real payments require an approved merchant account, server-side provider integration, signed webhook verification, reconciliation and end-to-end testing.

## Contributing

Use the issue templates for bugs and feature requests. Pull requests should include tests, describe security implications and avoid unrelated formatting changes. Never include customer data, credentials or private configuration in issues or pull requests.

## License

The repository includes the MIT License for project software. Third-party trademarks, product photographs, brand assets and manufacturer content are not relicensed; their owners retain their rights. Confirm image licences and permissions before commercial use.
