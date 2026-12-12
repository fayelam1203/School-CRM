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
npm run build      # typecheck + production build
npm run typecheck  # tsc -b
npm run preview    # preview the production build
npm run lint       # oxlint
npm run test       # vitest route + dropdown smoke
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

## AWS deploy prep (do not create paid resources yet)

This app is a static Vite SPA. After `npm run build`, `dist/` can be hosted on S3 + CloudFront, or as a container.

Prepared files (no AWS calls unless you opt in):

- `Dockerfile` + `deploy/nginx.conf` — nginx image with SPA fallback
- `infra/aws/static-site.yaml` — CloudFormation for a private S3 origin + CloudFront
- `scripts/aws-prepare-deploy.sh` — install, typecheck, lint, test, build; **stops** unless `CONFIRM_AWS_SPEND=yes`

Checklist before any billed create:

1. AWS account + IAM user/role with S3, CloudFront, and CloudFormation rights
2. AWS CLI configured (`aws sts get-caller-identity`)
3. Target region (Hong Kong is `ap-east-1`)
4. Globally unique `S3_BUCKET` name
5. Explicit spend confirmation from the product owner
6. Custom domain / ACM certificate only if a branded hostname is required (optional)

```bash
# Safe: builds and prints next steps. Does not create AWS resources.
bash scripts/aws-prepare-deploy.sh

# Paid create — only after spend confirmation:
CONFIRM_AWS_SPEND=yes AWS_REGION=ap-east-1 S3_BUCKET=your-unique-bucket \
  bash scripts/aws-prepare-deploy.sh
```

Local container check (free, no AWS):

```bash
docker build -t zero2-school-crm .
docker run --rm -p 8080:80 zero2-school-crm
```
