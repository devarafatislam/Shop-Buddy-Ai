/** Normalised shapes the bot sees, whatever database the shop uses. */
export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number | null;
  stock: number | null;
  inStock: boolean;
  category: string;
  image?: string;
  url?: string;
}

export interface OrderItem {
  name: string;
  qty: number;
  price: number | null;
}

export interface Order {
  orderNumber: string;
  email: string;
  phone: string;
  status: string;
  total: number | null;
  items: OrderItem[];
  eta: string | null;
  createdAt: string | null;
}

export interface ProductQuery {
  query?: string;
  category?: string;
  maxPrice?: number;
  limit?: number;
}

export interface CustomerContact {
  email?: string;
  phone?: string;
}

export interface ShopDataSource {
  searchProducts(q: ProductQuery): Promise<Product[]>;
  listCategories(): Promise<string[]>;
  getOrder(orderNumber: string): Promise<Order | null>;
  /** Most recent orders placed with this email or phone (signed-in customers only). */
  listOrdersByContact(contact: CustomerContact, limit?: number): Promise<Order[]>;
}

export const DEFAULT_PRODUCT_FIELDS = {
  name: "name",
  description: "description",
  price: "price",
  stock: "stock",
  category: "category",
  sku: "sku",
  image: "image",
  url: "url",
};

export const DEFAULT_ORDER_FIELDS = {
  orderNumber: "orderNumber",
  email: "customerEmail",
  phone: "customerPhone",
  status: "status",
  total: "total",
  items: "items",
  eta: "eta",
  createdAt: "createdAt",
};
