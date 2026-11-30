# MerchantOS

A modular commerce operations platform for managing orders, customers, inventory, revenue, and business performance.

Built with **Next.js 16**, **TypeScript**, **Feature-Based Architecture**, **BFF httpOnly Cookie Authentication**, **TanStack Query**, **Tailwind CSS v4**, **Recharts**, **Biome**, **Vitest**, and **MSW**.

## Modules

- **Executive Overview (`/dashboard`)**: Sales KPIs, Projections vs Actuals, Revenue Trends, Global Revenue Map, Top Selling Products, and Sales Channels.
- **Order Management (`/orders`, `/orders/[id]`)**: URL-synced search, status filtering, pagination, order detail view, payment history, and status transitions.
- **Customer CRM (`/customers`)**: Full CRUD with Zod + React Hook Form validation, server-side pagination, and search/status filters.
- **Product Catalog & Inventory (`/products`)**: SKU catalog, stock level badges, category filtering, and product creation dialog.
- **Analytics (`/analytics`)**: Conversion funnel, monthly revenue comparison, and traffic channel attribution.
- **Settings (`/settings`)**: Workspace profile, light/dark/system theme controls, and notification preferences.

## Running Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` (demo credentials are shown on `/login`).

## Checks

```bash
npm run check   # TypeScript + Next typegen + Biome lint
npm test        # Vitest unit & component tests
npm run build   # Production build
```
