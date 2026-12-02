# Repository Guidelines

## Project Structure & Module Organization

`server.js` configures Express, serves `public/`, and mounts the API routers.
Keep HTTP handlers in `routes/`: `products.js`, `orders.js`, `customers.js`, and
`reports.js`. Put reusable business rules in `lib/`, including pricing, GST,
inventory, Khata ledger, invoices, reports, and JSON storage. The browser UI is
in `public/index.html`, `public/js/app.js`, and `public/css/style.css`.
`config.js` contains shop, GST, coupon, and inventory settings. `data/db.json`
is the application data store; treat changes to it as data migrations, not
source formatting. Architecture documentation belongs in `docs/`.

## Build, Test, and Development Commands

- `npm start` starts the Express server on `PORT` or port `3000`.
- `npm test` currently exits with “no test specified”; no automated test suite
  or build step is configured.

Before opening a change, manually exercise the affected API/UI flow. For
example, test an order through the POS and inspect its invoice at
`/orders/:id/invoice`. Do not claim automated test coverage until a test runner
and tests have been added.

## Coding Style & Naming Conventions

Use CommonJS (`require`, `module.exports`), `var`, semicolons, and two-space
indentation, matching the existing code. Name modules in lowercase (`pricing.js`)
and exported helpers in camelCase (`computeTotals`). Keep route paths and error
responses consistent with neighboring handlers. Place shared calculations in
`lib/` instead of duplicating them in routes or browser code. Preserve money
rounding through the existing `round2` helpers.

## Data, GST, and Configuration

Orders are persisted by `lib/store.js` as the complete `data/db.json` document.
When changing checkout, ensure `lib/pricing.js`, `lib/tax.js`, and
`lib/invoice.js` agree on discounts and GST. Do not commit real credentials or
replace production-like data casually; `config.js` currently contains an admin
key and shop details.

## Commits & Pull Requests

Recent history uses short lowercase imperative subjects, for example `add GST
reconciliation report` or `fix invoice totals`. Keep commits focused. In pull
requests, describe the behavior change, identify modified routes/data fields,
link the relevant issue, and include screenshots for UI or printable-invoice
changes. State the manual checks performed and any migration or rollback steps.
