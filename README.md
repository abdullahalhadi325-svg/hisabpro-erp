<div align="center">

<img src="docs/banner.png" alt="HisabPro ERP / POS" width="100%">

# HisabPro ERP / POS

**Mobile-first shop ERP, POS and due ledger** · দোকানের হিসাব, এক জায়গায়

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2ea44f?style=for-the-badge)](https://hisabpro-erp-demo.vercel.app)
[![CI](https://github.com/abdullahalhadi325-svg/hisabpro-erp/actions/workflows/ci.yml/badge.svg)](https://github.com/abdullahalhadi325-svg/hisabpro-erp/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/abdullahalhadi325-svg/hisabpro-erp?style=for-the-badge)](https://github.com/abdullahalhadi325-svg/hisabpro-erp/releases/tag/v1.0.0)
![React](https://img.shields.io/badge/React-Vite-61dafb?style=for-the-badge&logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Concept](https://img.shields.io/badge/Concept_Project-Sample_Data-f59e0b?style=for-the-badge)

</div>

> **Honest label:** this is a concept project by Abdullah Al Hadi with sample data stored in your browser. It is not a live client system, and that honesty is part of the offer.

## Screenshots

<div align="center"><img src="docs/screenshots/mobile-pos.webp" width="260" alt="mobile-pos"> | <img src="docs/screenshots/mobile-dashboard.webp" width="260" alt="mobile-dashboard"> | <img src="docs/screenshots/desktop-dashboard.webp" width="260" alt="desktop-dashboard"></div>

## Why this exists

Small shops lose stock, customer due and daily profit across notebooks and memory. HisabPro puts billing, inventory and due in one mobile-first system.

## Features

| | |
|---|---|
| ✅ | POS billing that reduces stock and sends unpaid amounts to customer due |
| ✅ | Products, purchases and suppliers with low-stock awareness |
| ✅ | Customer due ledger with collections |
| ✅ | Sales history, returns, expenses and reports with CSV export |
| ✅ | Owner, Manager and Cashier roles with different permissions |
| ✅ | Bangla / English toggle, guided tour and printable invoice |

## Try the guided tour

1. Enter as Owner
2. Make a POS sale with part payment
3. Collect the customer due
4. Check low stock and reports
5. Print the invoice

Open the [live demo](https://hisabpro-erp-demo.vercel.app) — no password, pick a role and start. Use **Reset Demo** any time to restore sample data.

## Tech stack

React · Vite · Tailwind CSS · Framer Motion · localStorage data layer · GitHub Actions CI and release builds · Vercel hosting

## Architecture

```mermaid
flowchart LR
  UI[Mobile-first UI] --> Store[Shared store]
  Store --> Calc[Calculation helpers]
  Store --> LS[(localStorage)]
  Calc --> Reports[Dashboard and reports]
  Store -. production .-> API[Supabase / REST API]
```

## API and data

`src/lib/calc.js` exports `cartTotals`, `paymentSplit`, `applySaleStock`, `customerDue`, `supplierDue`, `reportSummary`, `toCSV`. `src/lib/data.js` exports `seedState`, `PERMISSIONS` and a `dataLayer` over localStorage.

There are **no fake HTTP endpoints** in this demo. Production path: replace the data layer with Supabase tables and row-level security, real authentication, and server-side validation, keeping the same calculation helpers. See [API and Data](wiki/API-and-Data.md) in the wiki pages prepared with this repo.

## Getting started

```bash
git clone https://github.com/abdullahalhadi325-svg/hisabpro-erp.git
cd hisabpro-erp
npm ci
npm run dev
```

## Testing

```bash
npm test   # 11 calculation test groups
npm run build
```

CI runs tests and build on every push; releases attach a built `dist` zip.

## Project structure

```text
src/          UI, views and components
src/lib/      data layer, seed data, calculation helpers
tests/        calculation tests
docs/         design system, banner, screenshots
.github/      CI and release workflows
```

## Roadmap

- [ ] Supabase backend with authentication and row-level security
- [ ] Multi-device sync and audit log
- [ ] Production deployment guide

## Author

**Abdullah Al Hadi** — founder, developer and marketer from Bangladesh.
[Portfolio](https://abdullahalhadi.vercel.app) · [GitHub](https://github.com/abdullahalhadi325-svg)

## Licence

No licence file: copyright retained by Abdullah Al Hadi. Ask before reuse.

<div align="center"><sub>Designed & Developed by Abdullah Al Hadi</sub></div>
