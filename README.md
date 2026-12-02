# MerchantOS

An interactive e-commerce operations and analytics ERP dashboard built with **Next.js 16**, **TypeScript**, **TanStack Query**, **Tailwind CSS v4**, **BFF httpOnly Cookie Auth**, **MSW**, **Biome**, and **Vitest**.

Manage orders, warehouse stock, supplier purchase orders, GST-ready INR billing, promotions, team roles, and a live audit trail in one connected workspace.

---

## Screen Mock

### Order Detail, Payment Fees & Lifecycle (Dark Theme)

![MerchantOS Order Detail Dark Theme](docs/screenshots/order-detail-dark.png)

> All monetary values are stored in paisa and formatted in INR (`₹`) with GST breakdowns, carrier tracking, payment fee reconciliation, and order lifecycle steps.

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

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` and click **Sign in** to pick either demo role.

---

## Verification

```bash
npm run format   # Biome format & write
npm run check    # Next.js typegen + TypeScript + Biome lint
npm test         # Vitest unit & integration suite (33 tests)
npm run build    # Production build
```
