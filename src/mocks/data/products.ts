export type MockProductStatus = "active" | "low_stock" | "out_of_stock";

export type MockProductChannel = "online" | "pos" | "wholesale";

export interface MockProductVariant {
  id: string;
  option: string;
  sku: string;
  priceCents: number;
  stock: number;
}

export interface MockProduct {
  id: string;
  sku: string;
  name: string;
  description: string;
  brand: string;
  category: "Apparel" | "Footwear" | "Outerwear" | "Accessories";
  priceCents: number;
  compareAtPriceCents: number | null;
  costCents: number | null;
  taxable: boolean;
  stock: number;
  reorderPoint: number;
  warehouse: "US-East (Newark)" | "US-West (Oakland)" | "EU-Central (Berlin)";
  barcode: string;
  weightGrams: number;
  trackInventory: boolean;
  tags: string[];
  channels: MockProductChannel[];
  variants: MockProductVariant[];
  soldQuantity: number;
  status: MockProductStatus;
  createdAt: string;
}

export const products: MockProduct[] = [
  {
    id: "prd_001",
    sku: "BW-101",
    name: "ASOS Ridley High Waist",
    description:
      "Tailored high-rise organic cotton blend trousers engineered for all-day comfort and crisp drape.",
    brand: "MerchantOS Core",
    category: "Apparel",
    priceCents: 349_900,
    compareAtPriceCents: 429_900,
    costCents: 135_000,
    taxable: true,
    stock: 46,
    reorderPoint: 15,
    warehouse: "US-East (Newark)",
    barcode: "8901425010114",
    weightGrams: 420,
    trackInventory: true,
    tags: ["bestseller", "core-denim", "spring-26"],
    channels: ["online", "pos", "wholesale"],
    variants: [
      {
        id: "var_101_s",
        option: "28 / Washed Indigo",
        sku: "BW-101-28",
        priceCents: 349_900,
        stock: 16,
      },
      {
        id: "var_101_m",
        option: "30 / Washed Indigo",
        sku: "BW-101-30",
        priceCents: 349_900,
        stock: 18,
      },
      {
        id: "var_101_l",
        option: "32 / Charcoal",
        sku: "BW-101-32",
        priceCents: 349_900,
        stock: 12,
      },
    ],
    soldQuantity: 82,
    status: "active",
    createdAt: "2026-09-12T10:00:00.000Z",
  },
  {
    id: "prd_002",
    sku: "BW-102",
    name: "Marco Lightweight Shirt",
    description:
      "Breathable 145gsm European linen-cotton button-down with mother-of-pearl hardware and relaxed collar.",
    brand: "Atelier Marco",
    category: "Apparel",
    priceCents: 499_900,
    compareAtPriceCents: 599_900,
    costCents: 189_000,
    taxable: true,
    stock: 28,
    reorderPoint: 12,
    warehouse: "US-East (Newark)",
    barcode: "8901425010220",
    weightGrams: 260,
    trackInventory: true,
    tags: ["linen", "menswear", "resort"],
    channels: ["online", "wholesale"],
    variants: [
      {
        id: "var_102_m",
        option: "M / Chalk",
        sku: "BW-102-M",
        priceCents: 499_900,
        stock: 14,
      },
      {
        id: "var_102_l",
        option: "L / Navy",
        sku: "BW-102-L",
        priceCents: 499_900,
        stock: 14,
      },
    ],
    soldQuantity: 37,
    status: "active",
    createdAt: "2026-09-15T11:30:00.000Z",
  },
  {
    id: "prd_003",
    sku: "BW-103",
    name: "Half Sleeve Shirt",
    description:
      "Boxy resort-cut half-sleeve jersey shirt in enzyme-washed combed cotton.",
    brand: "MerchantOS Core",
    category: "Apparel",
    priceCents: 179_900,
    compareAtPriceCents: null,
    costCents: 68_000,
    taxable: true,
    stock: 9,
    reorderPoint: 15,
    warehouse: "US-West (Oakland)",
    barcode: "8901425010336",
    weightGrams: 210,
    trackInventory: true,
    tags: ["essentials", "restock-soon"],
    channels: ["online", "pos"],
    variants: [
      {
        id: "var_103_s",
        option: "S / Bone",
        sku: "BW-103-S",
        priceCents: 179_900,
        stock: 4,
      },
      {
        id: "var_103_m",
        option: "M / Slate",
        sku: "BW-103-M",
        priceCents: 179_900,
        stock: 5,
      },
    ],
    soldQuantity: 64,
    status: "low_stock",
    createdAt: "2026-09-18T14:15:00.000Z",
  },
  {
    id: "prd_004",
    sku: "BW-104",
    name: "Lightweight Jacket",
    description:
      "Water-repellent recycled ripstop windshell with packable hood and two-way YKK storm zipper.",
    brand: "Northwind Lab",
    category: "Outerwear",
    priceCents: 169_900,
    compareAtPriceCents: 249_900,
    costCents: 64_000,
    taxable: true,
    stock: 112,
    reorderPoint: 20,
    warehouse: "US-West (Oakland)",
    barcode: "8901425010442",
    weightGrams: 340,
    trackInventory: true,
    tags: ["outerwear", "bestseller", "packable"],
    channels: ["online", "pos", "wholesale"],
    variants: [
      {
        id: "var_104_m",
        option: "M / Olive",
        sku: "BW-104-M",
        priceCents: 169_900,
        stock: 58,
      },
      {
        id: "var_104_l",
        option: "L / Obsidian",
        sku: "BW-104-L",
        priceCents: 169_900,
        stock: 54,
      },
    ],
    soldQuantity: 184,
    status: "active",
    createdAt: "2026-09-21T09:45:00.000Z",
  },
  {
    id: "prd_005",
    sku: "BW-105",
    name: "Marco Shoes",
    description:
      "Full-grain calfskin low-top court sneakers featuring vulcanized natural rubber cupsole.",
    brand: "Atelier Marco",
    category: "Footwear",
    priceCents: 399_900,
    compareAtPriceCents: 489_900,
    costCents: 148_000,
    taxable: true,
    stock: 19,
    reorderPoint: 10,
    warehouse: "EU-Central (Berlin)",
    barcode: "8901425010558",
    weightGrams: 890,
    trackInventory: true,
    tags: ["footwear", "leather"],
    channels: ["online", "pos"],
    variants: [
      {
        id: "var_105_42",
        option: "UK 8 / Espresso",
        sku: "BW-105-42",
        priceCents: 399_900,
        stock: 10,
      },
      {
        id: "var_105_43",
        option: "UK 9 / Espresso",
        sku: "BW-105-43",
        priceCents: 399_900,
        stock: 9,
      },
    ],
    soldQuantity: 64,
    status: "active",
    createdAt: "2026-09-24T16:20:00.000Z",
  },
  {
    id: "prd_006",
    sku: "BW-106",
    name: "Merino Crewneck Sweater",
    description:
      "Fine-gauge 100% Australian extrafine merino knitwear with ribbed cuffs and seamless saddle shoulders.",
    brand: "MerchantOS Core",
    category: "Apparel",
    priceCents: 449_900,
    compareAtPriceCents: 529_900,
    costCents: 175_000,
    taxable: true,
    stock: 0,
    reorderPoint: 15,
    warehouse: "US-East (Newark)",
    barcode: "8901425010664",
    weightGrams: 460,
    trackInventory: true,
    tags: ["knitwear", "winter", "sold-out"],
    channels: ["online"],
    variants: [
      {
        id: "var_106_m",
        option: "M / Oatmeal",
        sku: "BW-106-M",
        priceCents: 449_900,
        stock: 0,
      },
    ],
    soldQuantity: 51,
    status: "out_of_stock",
    createdAt: "2026-09-29T08:10:00.000Z",
  },
  {
    id: "prd_007",
    sku: "BW-107",
    name: "Canvas Everyday Tote",
    description:
      "18oz waxed cotton duck carryall with padded 16-inch laptop sleeve and bridle leather handles.",
    brand: "Northwind Lab",
    category: "Accessories",
    priceCents: 219_900,
    compareAtPriceCents: null,
    costCents: 72_000,
    taxable: true,
    stock: 74,
    reorderPoint: 15,
    warehouse: "US-East (Newark)",
    barcode: "8901425010770",
    weightGrams: 520,
    trackInventory: true,
    tags: ["accessories", "commute"],
    channels: ["online", "pos", "wholesale"],
    variants: [
      {
        id: "var_107_os",
        option: "One Size / Natural",
        sku: "BW-107-OS",
        priceCents: 219_900,
        stock: 74,
      },
    ],
    soldQuantity: 93,
    status: "active",
    createdAt: "2026-10-03T12:00:00.000Z",
  },
  {
    id: "prd_008",
    sku: "BW-108",
    name: "Quilted Travel Vest",
    description:
      "Recycled PrimaLoft insulated gilet designed to layer neatly beneath coats or over heavy fleece.",
    brand: "Northwind Lab",
    category: "Outerwear",
    priceCents: 549_900,
    compareAtPriceCents: 649_900,
    costCents: 215_000,
    taxable: true,
    stock: 7,
    reorderPoint: 12,
    warehouse: "US-West (Oakland)",
    barcode: "8901425010886",
    weightGrams: 390,
    trackInventory: true,
    tags: ["outerwear", "insulated"],
    channels: ["online", "wholesale"],
    variants: [
      {
        id: "var_108_m",
        option: "M / Sage",
        sku: "BW-108-M",
        priceCents: 549_900,
        stock: 3,
      },
      {
        id: "var_108_l",
        option: "L / Sage",
        sku: "BW-108-L",
        priceCents: 549_900,
        stock: 4,
      },
    ],
    soldQuantity: 42,
    status: "low_stock",
    createdAt: "2026-10-08T15:40:00.000Z",
  },
];
