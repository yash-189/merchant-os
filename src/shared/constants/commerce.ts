export const WAREHOUSES = [
  "US-East (Newark)",
  "US-West (Oakland)",
  "EU-Central (Berlin)",
] as const;

export type Warehouse = (typeof WAREHOUSES)[number];

export const DEFAULT_WAREHOUSE: Warehouse = WAREHOUSES[0];
