export const MOCK_LATENCY_MS = 300;

// Short on purpose, so the refresh flow runs during a normal demo session.
export const ACCESS_TOKEN_TTL_MS = 5 * 60 * 1000;

export interface DemoAccount {
  id: string;
  name: string;
  role: string;
  accessSummary: string;
  email: string;
  password: string;
}

export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    id: "usr_ops_admin",
    name: "Operations Admin",
    role: "Full workspace access",
    accessSummary:
      "All modules: Commerce, Inventory, Finance, Growth, Team, Audit Log, and Settings.",
    email: "demo@merchantos.com",
    password: "MerchantOS#2026",
  },
  {
    id: "usr_catalog_mgr",
    name: "Catalog Manager",
    role: "Orders & inventory",
    accessSummary:
      "Commerce & Inventory only. Finance, Growth, Team, Audit Log, and Settings are restricted.",
    email: "manager@merchantos.com",
    password: "Catalog#2026",
  },
] as const;

export const DEMO_CREDENTIALS = {
  email: DEMO_ACCOUNTS[0].email,
  password: DEMO_ACCOUNTS[0].password,
} as const;
