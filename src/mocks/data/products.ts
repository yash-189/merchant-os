export type MockProductStatus = "active" | "low_stock" | "out_of_stock";

export interface MockProduct {
  id: string;
  sku: string;
  name: string;
  category: "Apparel" | "Footwear" | "Outerwear" | "Accessories";
  priceCents: number;
  stock: number;
  soldQuantity: number;
  status: MockProductStatus;
  createdAt: string;
}

export const products: MockProduct[] = [
  {
    id: "prd_001",
    sku: "BW-101",
    name: "ASOS Ridley High Waist",
    category: "Apparel",
    priceCents: 7949,
    stock: 46,
    soldQuantity: 82,
    status: "active",
    createdAt: "2026-09-12T10:00:00.000Z",
  },
  {
    id: "prd_002",
    sku: "BW-102",
    name: "Marco Lightweight Shirt",
    category: "Apparel",
    priceCents: 12850,
    stock: 28,
    soldQuantity: 37,
    status: "active",
    createdAt: "2026-09-15T11:30:00.000Z",
  },
  {
    id: "prd_003",
    sku: "BW-103",
    name: "Half Sleeve Shirt",
    category: "Apparel",
    priceCents: 3999,
    stock: 9,
    soldQuantity: 64,
    status: "low_stock",
    createdAt: "2026-09-18T14:15:00.000Z",
  },
  {
    id: "prd_004",
    sku: "BW-104",
    name: "Lightweight Jacket",
    category: "Outerwear",
    priceCents: 2000,
    stock: 112,
    soldQuantity: 184,
    status: "active",
    createdAt: "2026-09-21T09:45:00.000Z",
  },
  {
    id: "prd_005",
    sku: "BW-105",
    name: "Marco Shoes",
    category: "Footwear",
    priceCents: 7949,
    stock: 19,
    soldQuantity: 64,
    status: "active",
    createdAt: "2026-09-24T16:20:00.000Z",
  },
  {
    id: "prd_006",
    sku: "BW-106",
    name: "Merino Crewneck Sweater",
    category: "Apparel",
    priceCents: 9400,
    stock: 0,
    soldQuantity: 51,
    status: "out_of_stock",
    createdAt: "2026-09-29T08:10:00.000Z",
  },
  {
    id: "prd_007",
    sku: "BW-107",
    name: "Canvas Everyday Tote",
    category: "Accessories",
    priceCents: 4500,
    stock: 74,
    soldQuantity: 93,
    status: "active",
    createdAt: "2026-10-03T12:00:00.000Z",
  },
  {
    id: "prd_008",
    sku: "BW-108",
    name: "Quilted Travel Vest",
    category: "Outerwear",
    priceCents: 11500,
    stock: 7,
    soldQuantity: 42,
    status: "low_stock",
    createdAt: "2026-10-08T15:40:00.000Z",
  },
];
