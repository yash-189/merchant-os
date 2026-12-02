import { customers } from "./data/customers";
import {
  auditLogs,
  campaigns,
  discounts,
  invoices,
  payouts,
  purchaseOrders,
  suppliers,
  teamMembers,
  warehouseStock,
} from "./data/erp";
import { orders, payments } from "./data/orders";
import { products } from "./data/products";
import { users } from "./data/users";
import { activities, notifications } from "./data/workspace";

interface AccessSession {
  userId: string;
  expiresAt: number;
}

const DB_SEED_VERSION = "merchantos-v7";

function createDb() {
  return {
    version: DB_SEED_VERSION,
    settings: {
      displayName: "MerchantOS Admin",
      workspaceName: "MerchantOS Store",
      gstRatePercent: 12,
      defaultWarehouse: "US-East (Newark)",
      orderAlerts: true,
      weeklyDigest: true,
    },
    users: structuredClone(users),
    customers: structuredClone(customers),
    orders: structuredClone(orders),
    payments: structuredClone(payments),
    products: structuredClone(products),
    warehouseStock: structuredClone(warehouseStock),
    suppliers: structuredClone(suppliers),
    purchaseOrders: structuredClone(purchaseOrders),
    invoices: structuredClone(invoices),
    payouts: structuredClone(payouts),
    campaigns: structuredClone(campaigns),
    discounts: structuredClone(discounts),
    teamMembers: structuredClone(teamMembers),
    auditLogs: structuredClone(auditLogs),
    notifications: structuredClone(notifications),
    activities: structuredClone(activities),
    accessTokens: new Map<string, AccessSession>(),
    refreshTokens: new Map<string, string>(),
    revokedTokens: new Set<string>(),
    loginAttempts: new Map<string, number>(),
  };
}

type Db = ReturnType<typeof createDb>;

// Kept on globalThis so edits that reload this module in dev don't sign
// everyone out. Resets automatically when DB_SEED_VERSION changes.
const store = globalThis as typeof globalThis & { __mockDb?: Db };
if (store.__mockDb?.version !== DB_SEED_VERSION) {
  store.__mockDb = createDb();
} else {
  store.__mockDb = { ...createDb(), ...store.__mockDb };
}
export const db: Db = store.__mockDb;

export function resetDb() {
  Object.assign(db, createDb());
}
