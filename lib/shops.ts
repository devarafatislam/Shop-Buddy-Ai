import "server-only";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import { collections } from "@/lib/db/collections";
import { generatePublicKey } from "@/lib/crypto";
import { demoOrdersFor, demoProductsFor } from "@/lib/demo-data";
import type { BotSettings, ShopDoc } from "@/lib/db/types";

export const DEFAULT_BOT: BotSettings = {
  name: "ShopBuddy",
  greeting: "Hey there! 👋 I can help you find products, track orders and answer questions.",
  accentColor: "#7c3aed",
  tone: "friendly",
  instructions: "",
  suggestions: ["Track my order", "Show me wireless earbuds", "What's your return policy?"],
};

export async function seedDemoData(shopId: ObjectId) {
  const { demoProducts, demoOrders } = await collections();
  const [hasProducts, hasOrders] = await Promise.all([
    demoProducts.countDocuments({ shopId }, { limit: 1 }),
    demoOrders.countDocuments({ shopId }, { limit: 1 }),
  ]);
  await Promise.all([
    hasProducts ? null : demoProducts.insertMany(demoProductsFor(shopId)),
    hasOrders ? null : demoOrders.insertMany(demoOrdersFor(shopId)),
  ]);
}

function slugify(name: string) {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base.length >= 2 ? base : "shop";
}

async function uniqueSlug(name: string): Promise<string> {
  const { shops } = await collections();
  const base = slugify(name);
  for (let i = 0; i < 20; i++) {
    const candidate = i === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
    if (!(await shops.countDocuments({ slug: candidate }, { limit: 1 }))) return candidate;
  }
  return `${base}-${new ObjectId().toHexString().slice(-8)}`;
}

/** Shops created before customer portals existed get a slug on first use. */
export async function ensureShopSlug(shop: ShopDoc): Promise<string> {
  if (shop.slug) return shop.slug;
  const { shops } = await collections();
  const slug = await uniqueSlug(shop.name);
  await shops.updateOne({ _id: shop._id, slug: { $exists: false } }, { $set: { slug } });
  shop.slug = slug;
  return slug;
}

export async function getShopBySlug(slug: string): Promise<ShopDoc | null> {
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return null;
  if (slug === HOUSE_SLUG) return getHouseShop();
  const { shops } = await collections();
  return shops.findOne({ slug });
}

export async function createShop(input: {
  ownerId: ObjectId;
  name: string;
  website?: string;
}): Promise<ShopDoc> {
  const { shops } = await collections();
  const now = new Date();
  const shop: ShopDoc = {
    _id: new ObjectId(),
    ownerId: input.ownerId,
    name: input.name,
    website: input.website ?? "",
    currency: "USD",
    publicKey: generatePublicKey(),
    slug: await uniqueSlug(input.name),
    allowedDomains: [],
    bot: { ...DEFAULT_BOT, greeting: `Hey there! 👋 Welcome to ${input.name}. How can I help you today?` },
    dataSource: { type: "demo" },
    plan: "starter",
    createdAt: now,
    updatedAt: now,
  };
  await shops.insertOne(shop);
  await seedDemoData(shop._id);
  return shop;
}

export async function getShopByPublicKey(publicKey: string): Promise<ShopDoc | null> {
  if (!/^sb_(live|house)_[a-z0-9]+$/i.test(publicKey)) return null;
  const { shops } = await collections();
  return shops.findOne({ publicKey });
}

export const HOUSE_KEY = "sb_house_main";
export const HOUSE_SLUG = "gadget-hub";

/** Demo customer for the Gadget Hub portal; matches demo orders ORD-1042 / ORD-1043. */
export const DEMO_CUSTOMER = { name: "Rahim", email: "rahim@example.com", password: "demo1234" };

/**
 * Demo shop owner: signs in to the dashboard of Gadget Hub (our own demo shop).
 * Change DEMO_OWNER_PASSWORD in production, or the demo dashboard is public.
 */
export const DEMO_OWNER = {
  name: "Demo Owner",
  email: "owner@gadgethub.demo",
  password: process.env.DEMO_OWNER_PASSWORD || "demo1234",
};

async function ensureDemoOwner(houseId: ObjectId) {
  const { users, shops } = await collections();
  let owner: { _id: ObjectId } | null = await users.findOne(
    { email: DEMO_OWNER.email },
    { projection: { _id: 1 } },
  );
  if (!owner) {
    const _id = new ObjectId();
    try {
      await users.insertOne({
        _id,
        name: DEMO_OWNER.name,
        email: DEMO_OWNER.email,
        passwordHash: await bcrypt.hash(DEMO_OWNER.password, 12),
        createdAt: new Date(),
      });
      owner = { _id };
    } catch {
      owner = await users.findOne({ email: DEMO_OWNER.email }, { projection: { _id: 1 } });
    }
  }
  if (owner) await shops.updateOne({ _id: houseId, ownerId: null }, { $set: { ownerId: owner._id } });
}

async function seedDemoCustomer(shopId: ObjectId) {
  const { customers } = await collections();
  await customers.updateOne(
    { shopId, email: DEMO_CUSTOMER.email },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        shopId,
        name: DEMO_CUSTOMER.name,
        email: DEMO_CUSTOMER.email,
        phone: "01711000001",
        passwordHash: await bcrypt.hash(DEMO_CUSTOMER.password, 10),
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );
}

/**
 * Our own bot, shown on the marketing site. It is created on first use, so a fresh
 * database works without running a seed script.
 */
export async function getHouseShop(): Promise<ShopDoc> {
  const { shops } = await collections();
  const existing = await shops.findOne({ publicKey: HOUSE_KEY });
  if (existing) {
    if (!existing.ownerId) await ensureDemoOwner(existing._id);
    if (!existing.slug) {
      // House shops created before portals existed.
      await shops.updateOne({ _id: existing._id }, { $set: { slug: HOUSE_SLUG } });
      existing.slug = HOUSE_SLUG;
      await seedDemoCustomer(existing._id);
    }
    return existing;
  }

  const now = new Date();
  const house: ShopDoc = {
    _id: new ObjectId(),
    ownerId: null,
    name: "Gadget Hub",
    website: "",
    currency: "USD",
    publicKey: HOUSE_KEY,
    slug: HOUSE_SLUG,
    allowedDomains: [],
    isHouse: true,
    bot: {
      ...DEFAULT_BOT,
      greeting:
        "Hey there! 👋 I'm ShopBuddy, the AI assistant for Gadget Hub. Ask me about products, prices, stock or your order. Try order ORD-1042 with email rahim@example.com.",
      instructions:
        "Gadget Hub ships within Bangladesh in 2-4 days and internationally in 7-14 days. Returns are accepted within 14 days for unused items in original packaging. Warranty is 1 year on all electronics. Support hours: 10am-8pm (GMT+6), every day.",
    },
    dataSource: { type: "demo" },
    plan: "scale",
    createdAt: now,
    updatedAt: now,
  };
  try {
    await shops.insertOne(house);
  } catch {
    // Another request created it at the same time (unique publicKey).
    return (await shops.findOne({ publicKey: HOUSE_KEY }))!;
  }
  await Promise.all([seedDemoData(house._id), seedDemoCustomer(house._id), ensureDemoOwner(house._id)]);
  return house;
}

/** Shape that is safe to send to the browser (no secrets). */
export function publicShopConfig(shop: ShopDoc) {
  return {
    key: shop.publicKey,
    slug: shop.slug,
    shopName: shop.name,
    bot: shop.bot,
  };
}
export type PublicShopConfig = ReturnType<typeof publicShopConfig>;
