# HisabPro ERP / POS

দোকানের হিসাব, পকেটে। A mobile-first ERP + POS for Bangladeshi small shops.

[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://hisabpro-erp-demo.vercel.app)
[![CI](https://github.com/abdullahalhadi325-svg/hisabpro-erp/actions/workflows/ci.yml/badge.svg)](https://github.com/abdullahalhadi325-svg/hisabpro-erp/actions/workflows/ci.yml)

**Live demo:** https://hisabpro-erp-demo.vercel.app

> **Concept Project.** This is a portfolio concept demo built by Abdullah Al Hadi.
> All names, numbers and records are sample data stored in your browser
> (localStorage). No real client, revenue or payment is involved.

## Features

- Owner / Manager / Cashier role picker with enforced permissions
- POS billing with stock reduction, partial payment and printable invoice
- Products & inventory with low-stock alerts
- Purchases & suppliers
- Customer due ledger with collections
- Sales history with returns
- Expenses, reports and CSV export
- Bangla / English toggle, guided tour and Reset Demo

## Tech stack

- React 18 + Vite 5
- Tailwind CSS 4
- Framer Motion
- Mobile-first UI (bottom navigation, bottom sheets), fully usable on desktop

## Run locally

```bash
npm ci
npm run dev
```

## Test & build

```bash
npm test
npm run build
```

## Project structure

```
src/          app source (views, components, lib/calc + lib/data)
tests/        calculation tests (node tests/calc.test.mjs)
docs/         design system notes
public/       static assets
```

## Roadmap

Production version would add a real backend (Supabase/Postgres), authentication,
multi-user sync and payment integration. The current demo keeps data per-browser
behind a data-layer abstraction so that swap stays clean.

## Author

**Abdullah Al Hadi** — founder, developer, marketer.
Portfolio: https://abdullahalhadi.vercel.app

Concept demo by Abdullah Al Hadi. All rights reserved.
