# Architecture decision record: incremental Clean Architecture

## Context

The existing storefront is a static HTML/CSS/JavaScript application. Its catalogue and UI logic were coupled in a large classic script. Checkout already crosses a Supabase Edge Function boundary, while PostgreSQL owns the authoritative product price and order rules.

## Decisions in this change

1. Move catalogue records into `src/domain/catalog/products.js`.
2. Move cart invariants into a pure domain policy with no browser dependencies.
3. Keep localStorage behind a browser adapter.
4. Move checkout payload validation into a pure domain policy.
5. Move HTTP/Fetch details behind an injectable order gateway.
6. Load the entry point as an ES module and test the extracted boundaries with Node's built-in test runner.

## Dependency direction

```text
Presentation (legacy app.js)
        |
        v
Domain policies <--- Infrastructure adapters
        ^
        |
Application use cases (next extraction)
```

Domain code must not import DOM, localStorage, Fetch, Supabase SDKs or framework packages. Infrastructure may implement application-facing ports. Presentation must not calculate authoritative prices or make authorization decisions.

## SOLID application

- SRP: one module per policy/adapter responsibility.
- OCP: add adapters without rewriting domain rules.
- LSP: adapters must honor their port contracts.
- ISP: keep ports narrow (cart storage and order gateway are separate).
- DIP: inject Fetch into the order gateway; keep domain independent.

## Migration status

**Implemented:** catalogue separation, cart policy, cart storage adapter, order validation policy, HTTP gateway, checkout use case, checkout presentation controller and unit tests.

**Not yet completed:** extracting the remaining DOM/event logic from `app.js` into presentation controllers; extracting checkout orchestration into an application use case; introducing a typed repository port for catalogue retrieval; end-to-end browser tests; accessibility testing; live Supabase policy verification.

Do not claim the entire legacy application has already been rewritten into Clean Architecture.
