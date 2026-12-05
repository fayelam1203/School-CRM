# ZERO2 School Operations CRM

Internal enterprise CRM for managing sales pipelines, quotations, invoices, cashflow forecasts, QEF funding, client relationships, and operations calendars.

## Stack

- React 18+ / Vite SPA + TypeScript
- Tailwind CSS
- Lucide React + Radix UI primitives
- Client-side mock data with `localStorage` persistence

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

### Other scripts

```bash
npm run build    # typecheck + production build
npm run preview  # preview the production build
npm run lint     # oxlint
```

## App structure

```text
src/
├── components/     # App shell, UI primitives
├── context/        # Mock data provider + localStorage sync
├── data/           # Seed mock dataset
├── pages/          # Route modules (Dashboard, Pipeline, stubs…)
├── utils/          # CSV export, formatters, storage helpers
├── App.tsx
└── main.tsx
```

## Notes

- Pipeline stages follow the 12 mandatory stages defined in the project harness (`technical.md`).
- Mock CRM data is stored under the `zero2-crm:` localStorage prefix; reset from **Admin**.
