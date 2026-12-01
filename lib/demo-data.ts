import type { DemoOrderDoc, DemoProductDoc } from "@/lib/db/types";

type Product = Omit<DemoProductDoc, "_id" | "shopId">;
type Order = Omit<DemoOrderDoc, "_id" | "shopId" | "createdAt"> & { daysAgo: number };

export const DEMO_PRODUCTS: Product[] = [
  { sku: "EAR-PRO-01", name: "Wireless Earbuds Pro", description: "Active noise cancelling earbuds with 32h battery, IPX5 water resistance and wireless charging case.", price: 59, stock: 42, category: "Audio" },
  { sku: "EAR-LITE-02", name: "Wireless Earbuds Lite", description: "Lightweight everyday earbuds, 20h battery, touch controls.", price: 29, stock: 120, category: "Audio" },
  { sku: "SPK-BOOM-01", name: "BoomBox Mini Speaker", description: "Portable Bluetooth speaker, 360° sound, 12h playtime, waterproof.", price: 45, stock: 18, category: "Audio" },
  { sku: "HP-STUDIO-01", name: "Studio Over-Ear Headphones", description: "Hi-res over-ear headphones with memory-foam cushions and 40h battery.", price: 129, stock: 9, category: "Audio" },
  { sku: "WAT-FIT-01", name: "FitPulse Smartwatch", description: "AMOLED smartwatch with heart-rate, SpO2, GPS and 10-day battery.", price: 89, stock: 25, category: "Wearables" },
  { sku: "WAT-KID-01", name: "KidSafe Watch", description: "GPS tracker watch for kids with SOS button and calling.", price: 49, stock: 0, category: "Wearables" },
  { sku: "CASE-BLK-01", name: "Phone Case (Black)", description: "Slim shock-absorbing silicone case, fits most 6.1\" phones.", price: 15, stock: 300, category: "Accessories" },
  { sku: "CHG-65W-01", name: "65W GaN Fast Charger", description: "Compact 3-port USB-C/USB-A charger, charges laptops and phones.", price: 35, stock: 64, category: "Accessories" },
  { sku: "PB-20K-01", name: "PowerBank 20000mAh", description: "High-capacity power bank with 22.5W fast charging and LED display.", price: 39, stock: 51, category: "Accessories" },
  { sku: "CBL-C-02", name: "Braided USB-C Cable (2m)", description: "Durable nylon braided cable, 100W PD, 480Mbps data.", price: 12, stock: 500, category: "Accessories" },
  { sku: "LAP-GAME-01", name: "Gaming Laptop 15\"", description: "RTX graphics, 16GB RAM, 1TB SSD, 165Hz display.", price: 1299, stock: 4, category: "Computers" },
  { sku: "KB-MECH-01", name: "Mechanical Keyboard RGB", description: "Hot-swappable mechanical keyboard with brown switches and RGB lighting.", price: 79, stock: 33, category: "Computers" },
  { sku: "MS-WL-01", name: "Ergo Wireless Mouse", description: "Silent-click ergonomic mouse with 6-month battery life.", price: 25, stock: 87, category: "Computers" },
  { sku: "CAM-WEB-4K", name: "4K Webcam", description: "4K webcam with auto-focus, dual mics and privacy shutter.", price: 69, stock: 14, category: "Computers" },
  { sku: "TAB-10-01", name: "Tab 10 Android Tablet", description: "10.4\" 2K display, 128GB storage, quad speakers.", price: 219, stock: 11, category: "Tablets" },
];

export const DEMO_ORDERS: Order[] = [
  { orderNumber: "ORD-1042", customerEmail: "rahim@example.com", customerPhone: "01711000001", items: [{ name: "Wireless Earbuds Pro", qty: 1, price: 59 }], total: 59, status: "shipped", eta: "Thursday", daysAgo: 3 },
  { orderNumber: "ORD-1043", customerEmail: "rahim@example.com", customerPhone: "01711000001", items: [{ name: "Phone Case (Black)", qty: 2, price: 15 }], total: 30, status: "delivered", eta: null, daysAgo: 12 },
  { orderNumber: "ORD-1050", customerEmail: "nusrat@example.com", customerPhone: "01811000002", items: [{ name: "FitPulse Smartwatch", qty: 1, price: 89 }, { name: "Braided USB-C Cable (2m)", qty: 1, price: 12 }], total: 101, status: "processing", eta: "Next Monday", daysAgo: 1 },
  { orderNumber: "ORD-2001", customerEmail: "john@example.com", customerPhone: "07700900123", items: [{ name: "Gaming Laptop 15\"", qty: 1, price: 1299 }], total: 1299, status: "pending", eta: "In 5-7 days", daysAgo: 0 },
  { orderNumber: "ORD-2002", customerEmail: "sara@example.com", customerPhone: "01911000003", items: [{ name: "Studio Over-Ear Headphones", qty: 1, price: 129 }], total: 129, status: "cancelled", eta: null, daysAgo: 6 },
];

export function demoProductsFor(shopId: DemoProductDoc["shopId"]): DemoProductDoc[] {
  return DEMO_PRODUCTS.map((p) => ({ ...p, shopId }));
}

export function demoOrdersFor(shopId: DemoOrderDoc["shopId"]): DemoOrderDoc[] {
  const now = Date.now();
  return DEMO_ORDERS.map(({ daysAgo, ...o }) => ({
    ...o,
    shopId,
    createdAt: new Date(now - daysAgo * 86_400_000),
  }));
}
