export interface MockWarehouseStock {
  id: string;
  sku: string;
  productName: string;
  warehouse: "US-East (Newark)" | "US-West (Oakland)" | "EU-Central (Berlin)";
  onHand: number;
  reserved: number;
  reorderPoint: number;
  status: "healthy" | "low_stock" | "out_of_stock";
  updatedAt: string;
}

export interface MockSupplier {
  id: string;
  code: string;
  name: string;
  contactEmail: string;
  region: string;
  leadTimeDays: number;
  activeSkus: number;
  status: "preferred" | "active" | "review";
}

export interface MockPurchaseOrder {
  id: string;
  poNumber: string;
  supplierName: string;
  warehouse: string;
  sku?: string;
  itemsCount: number;
  totalCents: number;
  expectedDate: string;
  status: "draft" | "in_transit" | "received" | "delayed";
}

export interface MockInvoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  orderNumber: string;
  issuedAt: string;
  dueDate: string;
  amountCents: number;
  status: "paid" | "pending" | "overdue";
}

export interface MockPayout {
  id: string;
  batchNumber: string;
  channel: "Razorpay" | "UPI / Cashfree" | "NEFT / RTGS";
  destination: string;
  grossCents: number;
  feesCents: number;
  netCents: number;
  settledAt: string;
  status: "settled" | "processing" | "scheduled";
}

export interface MockCampaign {
  id: string;
  name: string;
  channel: "Meta Ads" | "Google Search" | "Email" | "Affiliate";
  spendCents: number;
  revenueCents: number;
  conversions: number;
  status: "active" | "scheduled" | "paused" | "completed";
}

export interface MockDiscount {
  id: string;
  code: string;
  description: string;
  discountLabel: string;
  usedCount: number;
  usageLimit: number;
  expiresAt: string;
  status: "active" | "scheduled" | "expired";
}

export interface MockTeamMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Operations Admin" | "Catalog Manager" | "Finance Analyst";
  department: string;
  lastActive: string;
  status: "active" | "invited";
}

export interface MockAuditEntry {
  id: string;
  actor: string;
  action: string;
  resource: string;
  href?: string;
  ipAddress: string;
  timestamp: string;
  severity: "info" | "warning" | "critical";
}

export const warehouseStock: MockWarehouseStock[] = [
  {
    id: "stk_01",
    sku: "BW-101",
    productName: "ASOS Ridley High Waist",
    warehouse: "US-East (Newark)",
    onHand: 46,
    reserved: 8,
    reorderPoint: 15,
    status: "healthy",
    updatedAt: "2026-11-30T14:20:00.000Z",
  },
  {
    id: "stk_02",
    sku: "BW-102",
    productName: "Marco Lightweight Shirt",
    warehouse: "US-West (Oakland)",
    onHand: 28,
    reserved: 5,
    reorderPoint: 15,
    status: "healthy",
    updatedAt: "2026-11-30T11:15:00.000Z",
  },
  {
    id: "stk_03",
    sku: "BW-103",
    productName: "Half Sleeve Shirt",
    warehouse: "US-East (Newark)",
    onHand: 9,
    reserved: 4,
    reorderPoint: 15,
    status: "low_stock",
    updatedAt: "2026-11-30T09:05:00.000Z",
  },
  {
    id: "stk_04",
    sku: "BW-104",
    productName: "Lightweight Jacket",
    warehouse: "EU-Central (Berlin)",
    onHand: 112,
    reserved: 14,
    reorderPoint: 20,
    status: "healthy",
    updatedAt: "2026-11-29T18:40:00.000Z",
  },
  {
    id: "stk_05",
    sku: "BW-106",
    productName: "Merino Crewneck Sweater",
    warehouse: "US-West (Oakland)",
    onHand: 0,
    reserved: 0,
    reorderPoint: 12,
    status: "out_of_stock",
    updatedAt: "2026-11-29T15:10:00.000Z",
  },
  {
    id: "stk_06",
    sku: "BW-108",
    productName: "Quilted Travel Vest",
    warehouse: "EU-Central (Berlin)",
    onHand: 7,
    reserved: 2,
    reorderPoint: 12,
    status: "low_stock",
    updatedAt: "2026-11-28T20:00:00.000Z",
  },
];

export const suppliers: MockSupplier[] = [
  {
    id: "sup_01",
    code: "SUP-204",
    name: "Northstar Textiles Ltd.",
    contactEmail: "orders@northstartextiles.com",
    region: "United States",
    leadTimeDays: 6,
    activeSkus: 18,
    status: "preferred",
  },
  {
    id: "sup_02",
    code: "SUP-209",
    name: "Atelier Milan Footwear",
    contactEmail: "fulfillment@ateliermilan.it",
    region: "Italy",
    leadTimeDays: 12,
    activeSkus: 9,
    status: "preferred",
  },
  {
    id: "sup_03",
    code: "SUP-215",
    name: "Pacific Loom Apparel",
    contactEmail: "supply@pacificloom.co",
    region: "Vietnam",
    leadTimeDays: 18,
    activeSkus: 24,
    status: "active",
  },
  {
    id: "sup_04",
    code: "SUP-221",
    name: "Nordic Craft Outerwear",
    contactEmail: "ops@nordiccraft.se",
    region: "Sweden",
    leadTimeDays: 14,
    activeSkus: 11,
    status: "review",
  },
];

export const purchaseOrders: MockPurchaseOrder[] = [
  {
    id: "po_01",
    poNumber: "#PO-4081",
    supplierName: "Northstar Textiles Ltd.",
    warehouse: "US-East (Newark)",
    sku: "BW-103",
    itemsCount: 120,
    totalCents: 18_400_000,
    expectedDate: "2026-12-06T00:00:00.000Z",
    status: "in_transit",
  },
  {
    id: "po_02",
    poNumber: "#PO-4080",
    supplierName: "Pacific Loom Apparel",
    warehouse: "US-West (Oakland)",
    sku: "BW-106",
    itemsCount: 80,
    totalCents: 14_650_000,
    expectedDate: "2026-12-03T00:00:00.000Z",
    status: "delayed",
  },
  {
    id: "po_03",
    poNumber: "#PO-4079",
    supplierName: "Atelier Milan Footwear",
    warehouse: "EU-Central (Berlin)",
    sku: "BW-105",
    itemsCount: 45,
    totalCents: 9_850_000,
    expectedDate: "2026-11-28T00:00:00.000Z",
    status: "received",
  },
  {
    id: "po_04",
    poNumber: "#PO-4078",
    supplierName: "Nordic Craft Outerwear",
    warehouse: "EU-Central (Berlin)",
    sku: "BW-108",
    itemsCount: 60,
    totalCents: 21_200_000,
    expectedDate: "2026-12-12T00:00:00.000Z",
    status: "draft",
  },
];

export const invoices: MockInvoice[] = [
  {
    id: "inv_01",
    invoiceNumber: "INV-9041",
    customerName: "Natali Craig",
    orderNumber: "#1001",
    issuedAt: "2026-11-24T09:00:00.000Z",
    dueDate: "2026-12-08T00:00:00.000Z",
    amountCents: 489_900,
    status: "paid",
  },
  {
    id: "inv_02",
    invoiceNumber: "INV-9040",
    customerName: "Kate Morrison",
    orderNumber: "#1002",
    issuedAt: "2026-11-22T12:30:00.000Z",
    dueDate: "2026-12-06T00:00:00.000Z",
    amountCents: 842_500,
    status: "pending",
  },
  {
    id: "inv_03",
    invoiceNumber: "INV-9039",
    customerName: "Drew Cano",
    orderNumber: "#1003",
    issuedAt: "2026-11-10T10:15:00.000Z",
    dueDate: "2026-11-24T00:00:00.000Z",
    amountCents: 319_900,
    status: "overdue",
  },
  {
    id: "inv_04",
    invoiceNumber: "INV-9038",
    customerName: "Orlando Diggs",
    orderNumber: "#1004",
    issuedAt: "2026-11-18T14:45:00.000Z",
    dueDate: "2026-12-02T00:00:00.000Z",
    amountCents: 1_240_000,
    status: "paid",
  },
  {
    id: "inv_05",
    invoiceNumber: "INV-9037",
    customerName: "Andi Lane",
    orderNumber: "#1005",
    issuedAt: "2026-11-26T16:00:00.000Z",
    dueDate: "2026-12-10T00:00:00.000Z",
    amountCents: 264_900,
    status: "pending",
  },
];

export const payouts: MockPayout[] = [
  {
    id: "payb_01",
    batchNumber: "STL-2026-118",
    channel: "Razorpay",
    destination: "HDFC Corporate ••4821",
    grossCents: 98_420_000,
    feesCents: 1_968_400,
    netCents: 96_451_600,
    settledAt: "2026-11-30T08:00:00.000Z",
    status: "settled",
  },
  {
    id: "payb_02",
    batchNumber: "STL-2026-117",
    channel: "UPI / Cashfree",
    destination: "HDFC Corporate ••4821",
    grossCents: 56_450_000,
    feesCents: 564_500,
    netCents: 55_885_500,
    settledAt: "2026-12-01T08:00:00.000Z",
    status: "processing",
  },
  {
    id: "payb_03",
    batchNumber: "STL-2026-116",
    channel: "NEFT / RTGS",
    destination: "ICICI Operating ••1094",
    grossCents: 42_000_000,
    feesCents: 25_000,
    netCents: 41_975_000,
    settledAt: "2026-12-03T08:00:00.000Z",
    status: "scheduled",
  },
];

export const campaigns: MockCampaign[] = [
  {
    id: "cmp_01",
    name: "Winter Outerwear Launch",
    channel: "Meta Ads",
    spendCents: 18_500_000,
    revenueCents: 84_200_000,
    conversions: 312,
    status: "active",
  },
  {
    id: "cmp_02",
    name: "Brand Search Defense",
    channel: "Google Search",
    spendCents: 9_200_000,
    revenueCents: 54_800_000,
    conversions: 245,
    status: "active",
  },
  {
    id: "cmp_03",
    name: "VIP Loyalty Winback",
    channel: "Email",
    spendCents: 2_400_000,
    revenueCents: 31_500_000,
    conversions: 128,
    status: "completed",
  },
  {
    id: "cmp_04",
    name: "Holiday Creator Drop",
    channel: "Affiliate",
    spendCents: 12_000_000,
    revenueCents: 0,
    conversions: 0,
    status: "scheduled",
  },
];

export const discounts: MockDiscount[] = [
  {
    id: "dsc_01",
    code: "WELCOME15",
    description: "15% off first storefront order",
    discountLabel: "15% OFF",
    usedCount: 418,
    usageLimit: 1000,
    expiresAt: "2026-12-31T00:00:00.000Z",
    status: "active",
  },
  {
    id: "dsc_02",
    code: "WINTER500",
    description: "₹500 off outerwear orders over ₹3,500",
    discountLabel: "₹500 OFF",
    usedCount: 164,
    usageLimit: 500,
    expiresAt: "2026-12-20T00:00:00.000Z",
    status: "active",
  },
  {
    id: "dsc_03",
    code: "VIPFREESHIP",
    description: "Complimentary express shipping",
    discountLabel: "Free Ship",
    usedCount: 92,
    usageLimit: 250,
    expiresAt: "2027-01-15T00:00:00.000Z",
    status: "scheduled",
  },
  {
    id: "dsc_04",
    code: "AUTUMN10",
    description: "Seasonal storewide markdown",
    discountLabel: "10% OFF",
    usedCount: 500,
    usageLimit: 500,
    expiresAt: "2026-11-15T00:00:00.000Z",
    status: "expired",
  },
];

export const teamMembers: MockTeamMember[] = [
  {
    id: "tm_01",
    name: "Natali Craig",
    email: "natali@merchantos.com",
    role: "Owner",
    department: "Executive",
    lastActive: "Just now",
    status: "active",
  },
  {
    id: "tm_02",
    name: "Orlando Diggs",
    email: "orlando@merchantos.com",
    role: "Operations Admin",
    department: "Fulfillment",
    lastActive: "14 mins ago",
    status: "active",
  },
  {
    id: "tm_03",
    name: "Kate Morrison",
    email: "kate@merchantos.com",
    role: "Catalog Manager",
    department: "Merchandising",
    lastActive: "2 hours ago",
    status: "active",
  },
  {
    id: "tm_04",
    name: "Drew Cano",
    email: "drew@merchantos.com",
    role: "Finance Analyst",
    department: "Finance",
    lastActive: "Pending invite",
    status: "invited",
  },
];

export const auditLogs: MockAuditEntry[] = [
  {
    id: "aud_01",
    actor: "Operations Admin",
    action: "Updated order status to Shipped",
    resource: "Order #1003",
    href: "/orders/ord_003",
    ipAddress: "192.168.10.24",
    timestamp: "2026-11-30T19:12:00.000Z",
    severity: "info",
  },
  {
    id: "aud_02",
    actor: "Catalog Manager",
    action: "Adjusted warehouse stock (+25 units)",
    resource: "SKU BW-103",
    href: "/inventory",
    ipAddress: "192.168.10.41",
    timestamp: "2026-11-30T17:45:00.000Z",
    severity: "info",
  },
  {
    id: "aud_03",
    actor: "Operations Admin",
    action: "Flagged delayed vendor shipment",
    resource: "PO #4080",
    href: "/inventory/purchase-orders",
    ipAddress: "192.168.10.24",
    timestamp: "2026-11-30T15:30:00.000Z",
    severity: "warning",
  },
  {
    id: "aud_04",
    actor: "System Policy",
    action: "Blocked login after 5 failed attempts",
    resource: "auth/login",
    href: "/team",
    ipAddress: "203.0.113.19",
    timestamp: "2026-11-30T11:05:00.000Z",
    severity: "critical",
  },
];
