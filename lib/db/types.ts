import type { ObjectId } from "mongodb";
import type { UIMessage } from "ai";

export type Plan = "starter" | "growth" | "scale";

export const PLAN_LIMITS: Record<Plan, { monthlyMessages: number; label: string }> = {
  starter: { monthlyMessages: 1_000, label: "Starter" },
  growth: { monthlyMessages: 10_000, label: "Growth" },
  scale: { monthlyMessages: 100_000, label: "Scale" },
};

export interface UserDoc {
  _id: ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export interface BotSettings {
  name: string;
  greeting: string;
  accentColor: string;
  tone: "friendly" | "professional" | "playful";
  /** Extra instructions written by the shop owner (policies, shipping info, etc). */
  instructions: string;
  /** Quick-reply chips shown before the first message. */
  suggestions: string[];
}

/** How the bot reads the shop's catalogue and orders. */
export type DataSourceConfig =
  | { type: "demo" }
  | {
      type: "mongodb";
      /** AES-256-GCM encrypted connection string. Never sent to the browser. */
      uriEncrypted: string;
      /** Host part only, safe to display. */
      uriHint: string;
      dbName: string;
      products: { collection: string; fields: ProductFieldMap };
      orders: { collection: string; fields: OrderFieldMap };
    };

export type ProductFieldMap = {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  sku: string;
  image: string;
  url: string;
};

export type OrderFieldMap = {
  orderNumber: string;
  email: string;
  phone: string;
  status: string;
  total: string;
  items: string;
  eta: string;
  createdAt: string;
};

export interface ShopDoc {
  _id: ObjectId;
  ownerId: ObjectId | null;
  name: string;
  website: string;
  currency: string;
  publicKey: string;
  /** URL name of the customer portal: /s/<slug> */
  slug: string;
  /** Hostnames allowed to embed the widget, e.g. "myshop.com". Empty = any (dev only). */
  allowedDomains: string[];
  bot: BotSettings;
  dataSource: DataSourceConfig;
  plan: Plan;
  /** The platform's own shop that powers the bot on our marketing site. */
  isHouse?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DemoProductDoc {
  _id?: ObjectId;
  shopId: ObjectId;
  sku: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
  url?: string;
}

export interface DemoOrderDoc {
  _id?: ObjectId;
  shopId: ObjectId;
  orderNumber: string;
  customerEmail: string;
  customerPhone: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
  eta: string | null;
  createdAt: Date;
}

export interface ConversationDoc {
  _id: ObjectId;
  shopId: ObjectId;
  visitorId: string;
  messages: UIMessage[];
  messageCount: number;
  firstUserMessage: string;
  source: "widget" | "playground" | "house" | "portal";
  /** Set when a signed-in customer chatted from the shop's customer portal. */
  customer?: { id: ObjectId; name: string; contact: string };
  createdAt: Date;
  lastMessageAt: Date;
}

/** A shop's end customer (signs in on /s/<slug> with email or phone). */
export interface CustomerDoc {
  _id: ObjectId;
  shopId: ObjectId;
  name: string;
  email?: string;
  /** Digits only, local format (e.g. 01711000001). */
  phone?: string;
  passwordHash: string;
  createdAt: Date;
  lastLoginAt?: Date;
}

export interface TicketDoc {
  _id: ObjectId;
  shopId: ObjectId;
  kind: "refund" | "human_handoff";
  orderNumber?: string;
  customerEmail?: string;
  reason: string;
  status: "open" | "resolved";
  conversationId?: ObjectId;
  createdAt: Date;
}

export interface UsageDoc {
  _id: string; // `${shopId}:${yyyy-mm}`
  shopId: ObjectId;
  month: string;
  messages: number;
}
