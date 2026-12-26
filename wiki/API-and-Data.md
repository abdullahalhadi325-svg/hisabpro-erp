# API and Data

`src/lib/calc.js` exports `cartTotals`, `paymentSplit`, `applySaleStock`, `customerDue`, `supplierDue`, `reportSummary`, `toCSV`. `src/lib/data.js` exports `seedState`, `PERMISSIONS` and a `dataLayer` over localStorage.

No HTTP API exists in the demo; do not call invented endpoints. Production design: REST/Supabase tables mirroring seed entities, auth with role claims, RLS per workspace, server validation of money and stock, idempotent writes for payments/orders.
