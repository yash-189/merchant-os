# MerchantOS

[![CI](https://github.com/yash-189/merchant-os/actions/workflows/ci.yml/badge.svg)](https://github.com/yash-189/merchant-os/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?logo=vercel)](https://merchant-os-jet.vercel.app)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/node-%3E%3D22-339933)
![Tests](https://img.shields.io/badge/Tested-Vitest_+_MSW-6E9F18?logo=vitest&logoColor=white)

An interactive e-commerce operations and analytics ERP dashboard built with **Next.js 16**, **TypeScript**, **TanStack Query**, **Tailwind CSS v4**, **BFF httpOnly Cookie Auth**, **MSW**, **Biome**, and **Vitest**.

Manage orders, warehouse stock, supplier purchase orders, GST-ready INR billing, promotions, team roles, and a live audit trail in one connected workspace.

**[Open Live Demo →](https://merchant-os-jet.vercel.app)** *(1-click demo login available for both `Operations Admin` and `Catalog Manager`)*

---

## Screen Mocks

### Executive Dashboard (Desktop & Mobile)

![MerchantOS Executive Dashboard Mockup](docs/screenshots/dashboard-mockup.png)

### Workspace Views

| Orders & Live Activity Rail | Analytics & Conversion Funnel |
| :---: | :---: |
| ![MerchantOS Orders Mockup](docs/screenshots/orders-mockup.png) | ![MerchantOS Analytics Mockup](docs/screenshots/analytics-mockup.png) |
| **Stock & Warehouses** | **Order Detail & Payment Fees (Dark)** |
| ![MerchantOS Inventory Mockup](docs/screenshots/inventory-mockup.png) | ![MerchantOS Order Detail Dark Theme](docs/screenshots/order-detail-dark.png) |

---

## Core Modules

| Area | Routes | Highlights |
| :--- | :--- | :--- |
| **Commerce** | `/dashboard`, `/orders`, `/orders/[id]`, `/customers`, `/products`, `/analytics` | Sales KPIs, projections vs. actuals, revenue charts, URL-synced tables, full CRUD, order detail & lifecycle timeline |
| **Inventory** | `/inventory`, `/inventory/purchase-orders`, `/inventory/suppliers` | Multi-warehouse stock levels, one-click `+25` restock, supplier directory, PO receiving |
| **Finance** | `/finance`, `/finance/payouts` | Order-linked invoices, GST calculation, payment settlement status, gross vs. fee reconciliation |
| **Growth** | `/campaigns`, `/discounts` | Marketing campaign status & budget tracking, toggleable promo codes |
| **Governance** | `/team`, `/audit-log`, `/settings` | Team role management, automatic workspace audit trail, persisted store & GST preferences |

---

## Cross-Module Sync

Actions in one screen automatically update related modules in the in-browser MSW backend:

```mermaid
flowchart LR
  PO["Receive Purchase Order"] --> Stock["Increment Warehouse Stock"]
  Stock --> Product["Update Product Status (Active / Out of Stock)"]
  Order["Update Order / Invoice"] --> Payout["Sync Order & Payout Totals"]
  PO --> Audit["Write Audit Log + Live Activity Feed"]
  Order --> Audit
```

---

## Role-Based Access Control (RBAC)

Enforced across **route guards**, **navigation filtering**, and **mock API handlers (`403 FORBIDDEN`)**.

| Role | Demo Email | Password | Allowed Modules |
| :--- | :--- | :--- | :--- |
| **Operations Admin** | `demo@merchantos.com` | `MerchantOS#2026` | Full workspace access (all modules) |
| **Catalog Manager** | `manager@merchantos.com` | `Catalog#2026` | Commerce & Inventory only (`Finance`, `Growth`, `Team`, `Audit Log`, `Settings` restricted) |
| **Finance Analyst** | *Team role* | — | Dashboard, Orders, Analytics, Finance, Audit Log |

Both demo accounts are available as **1-click quick-fill cards** on `/login`.

---

## Architecture

```text
src/
├── app/
│   ├── (marketing)/        # Landing page
│   ├── (auth)/login/       # Sign-in page (no-store + signed-in redirect)
│   ├── (app)/              # Protected workspace routes + RoleGuard
│   └── api/                # BFF auth refresh & backend proxy routes
├── features/               # Domain modules (api, hooks, queries, schemas, components)
├── lib/                    # RBAC policy, session cookies, HTTP client, routes
├── mocks/                  # MSW handlers, cross-module effects, seeded INR store data
├── shared/                 # Currency/date formatters, shared hooks, constants
└── ui/                     # Reusable DataTable, layout shell, theme, primitives
```

---

## Running Locally

Requires Node 22 or newer (`nvm use` picks up `.nvmrc`).

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` and click **Sign in** to pick either demo role.

The defaults run the built-in MSW mock backend (`API_MOCKING=enabled`, `API_URL=http://localhost:3000/api/mock`). To point at a real backend API, set `API_MOCKING=disabled` and update `API_URL` in `.env.local`.

---

## Scripts

| Script | Does |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Serve the production build |
| `npm run check` | Run Next.js typegen, TypeScript, and Biome lint |
| `npm run format` | Format and apply safe lint fixes with Biome |
| `npm test` | Run the Vitest unit and integration suite |
