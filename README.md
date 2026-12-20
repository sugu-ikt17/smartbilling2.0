# SmartBilling 2.0

A web-based billing and business management project for handling invoices, client records, expenses and financial reporting.

## Features represented in the codebase

- Business dashboard and client management
- Invoice creation and invoice history
- Expense tracking, payment views and recovery workflows
- GST/tax views and reports
- Account registration and authentication

## Technology stack

| Layer | Technology |
| --- | --- |
| Application | Next.js 14, React, TypeScript |
| Styling | Tailwind CSS |
| Data | PostgreSQL and Prisma |
| Authentication | NextAuth |
| Charts | Recharts |

## Local development

Prerequisites: Node.js, npm and a development PostgreSQL database.

```bash
git clone https://github.com/sugu-ikt17/smartbilling2.0.git
cd smartbilling2.0
npm install
```

Configure `DATABASE_URL` and `DIRECT_URL` for a disposable development database in a local `.env` file. Configure authentication and any optional integrations required by the code before running. Do not commit secrets.

```bash
npx prisma db push
npm run dev
```

Open http://localhost:3000. Use an empty development database when applying the schema.

## Source layout

- `src/app/` — pages and API routes
- `src/components/` — reusable UI and charts
- `prisma/schema.prisma` — database schema

## Status

Development project. This documentation is based on the repository structure and dependencies; runtime functionality and production security have not been verified.
