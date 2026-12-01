"use server";

import { refresh } from "next/cache";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireShop } from "@/lib/auth/dal";
import { collections } from "@/lib/db/collections";
import { connectionHint, decryptSecret, encryptSecret, generatePublicKey } from "@/lib/crypto";
import { testMongoConnection } from "@/lib/datasource/mongodb";
import { demoOrdersFor, demoProductsFor } from "@/lib/demo-data";
import type { DataSourceConfig, OrderFieldMap, ProductFieldMap } from "@/lib/db/types";

export type ActionState = {
  ok?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
};

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[issue.path.join(".")] ??= issue.message;
  return out;
}

/* ---------------- Bot appearance & behaviour ---------------- */

const botSchema = z.object({
  name: z.string().trim().min(2).max(40),
  greeting: z.string().trim().min(2).max(300),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour like #7c3aed"),
  tone: z.enum(["friendly", "professional", "playful"]),
  instructions: z.string().max(4000, "Keep it under 4000 characters"),
  suggestions: z.string().max(400),
});

export async function updateBot(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { shop } = await requireShop();
  const parsed = botSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), error: "Please fix the highlighted fields." };

  const { suggestions, ...rest } = parsed.data;
  const { shops } = await collections();
  await shops.updateOne(
    { _id: shop._id },
    {
      $set: {
        bot: {
          ...rest,
          suggestions: suggestions
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 4)
            .map((s) => s.slice(0, 60)),
        },
        updatedAt: new Date(),
      },
    },
  );
  refresh();
  return { ok: true, message: "Bot settings saved." };
}

/* ---------------- Store & install settings ---------------- */

const settingsSchema = z.object({
  name: z.string().trim().min(2).max(80),
  website: z.union([z.literal(""), z.string().trim().url("Enter a full URL, e.g. https://mystore.com")]),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "3-letter currency code, e.g. USD or BDT"),
  allowedDomains: z.string().max(2000),
});

function normaliseDomain(input: string): string | null {
  const v = input.trim().toLowerCase();
  if (!v) return null;
  try {
    const host = new URL(v.includes("://") ? v : `https://${v}`).hostname;
    return /^(\*\.)?[a-z0-9.-]+$/.test(host) ? host : null;
  } catch {
    return /^\*\.[a-z0-9.-]+$/.test(v) ? v : null;
  }
}

export async function updateSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { shop } = await requireShop();
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = settingsSchema.safeParse({ ...raw, currency: (raw.currency ?? "").toUpperCase() });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), error: "Please fix the highlighted fields." };

  const domains = parsed.data.allowedDomains.split(/[\s,]+/).filter(Boolean);
  const normalised = domains.map(normaliseDomain);
  if (normalised.some((d) => d === null)) {
    return { fieldErrors: { allowedDomains: "One of the domains is not valid." } };
  }

  const { shops } = await collections();
  await shops.updateOne(
    { _id: shop._id },
    {
      $set: {
        name: parsed.data.name,
        website: parsed.data.website,
        currency: parsed.data.currency,
        allowedDomains: [...new Set(normalised as string[])].slice(0, 20),
        updatedAt: new Date(),
      },
    },
  );
  refresh();
  return { ok: true, message: "Settings saved." };
}

export async function rotatePublicKey(): Promise<void> {
  const { shop } = await requireShop();
  const { shops } = await collections();
  await shops.updateOne({ _id: shop._id }, { $set: { publicKey: generatePublicKey(), updatedAt: new Date() } });
  refresh();
}

/* ---------------- Data source ---------------- */

const identifier = z
  .string()
  .trim()
  .min(1, "Required")
  .max(120)
  .regex(/^[A-Za-z0-9_.-]+$/, "Letters, numbers, _ . - only")
  .refine((v) => !v.startsWith("$"), "Cannot start with $");
const optionalField = z.union([z.literal(""), identifier]);

const mongoSchema = z.object({
  uri: z.string().trim().max(2000),
  dbName: identifier,
  productsCollection: identifier,
  ordersCollection: identifier,
  p_name: identifier,
  p_description: optionalField,
  p_price: optionalField,
  p_stock: optionalField,
  p_category: optionalField,
  p_sku: optionalField,
  p_image: optionalField,
  p_url: optionalField,
  o_orderNumber: identifier,
  o_email: optionalField,
  o_phone: optionalField,
  o_status: optionalField,
  o_total: optionalField,
  o_items: optionalField,
  o_eta: optionalField,
  o_createdAt: optionalField,
});

/** Builds the config from the form; reuses the saved connection string when the field is left blank. */
async function parseMongoForm(formData: FormData) {
  const { shop } = await requireShop();
  const parsed = mongoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { shop, error: fieldErrors(parsed.error) } as const;
  const d = parsed.data;

  let uri = d.uri;
  if (!uri && shop.dataSource.type === "mongodb") uri = decryptSecret(shop.dataSource.uriEncrypted);
  if (!uri) return { shop, error: { uri: "Paste your MongoDB connection string" } } as const;
  if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
    return { shop, error: { uri: "Must start with mongodb:// or mongodb+srv://" } } as const;
  }

  const products: ProductFieldMap = {
    name: d.p_name, description: d.p_description, price: d.p_price, stock: d.p_stock,
    category: d.p_category, sku: d.p_sku, image: d.p_image, url: d.p_url,
  };
  const orders: OrderFieldMap = {
    orderNumber: d.o_orderNumber, email: d.o_email, phone: d.o_phone, status: d.o_status,
    total: d.o_total, items: d.o_items, eta: d.o_eta, createdAt: d.o_createdAt,
  };
  return {
    shop,
    config: {
      uri,
      dbName: d.dbName,
      products: { collection: d.productsCollection, fields: products },
      orders: { collection: d.ordersCollection, fields: orders },
    },
  } as const;
}

function connectionError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (/auth/i.test(msg)) return "Authentication failed — check the username and password in the connection string.";
  if (/ENOTFOUND|querySrv/i.test(msg)) return "Host not found — check the cluster address.";
  if (/timed out|Server selection/i.test(msg)) {
    return "Could not reach the database. In MongoDB Atlas → Network Access, allow this server's IP (or 0.0.0.0/0).";
  }
  return "Connection failed. Double-check the connection string and database name.";
}

export async function testDataSource(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const result = await parseMongoForm(formData);
  if ("error" in result) return { fieldErrors: result.error, error: "Please fix the highlighted fields." };
  try {
    const r = await testMongoConnection(result.config);
    return {
      ok: true,
      message: `Connected ✓ ${r.products} products, ${r.orders} orders found.${
        r.sampleProductName ? ` Sample product: “${r.sampleProductName}”.` : ""
      }${r.sampleFields.length ? ` Product fields: ${r.sampleFields.join(", ")}` : ""}`,
    };
  } catch (err) {
    return { error: connectionError(err) };
  }
}

export async function saveDataSource(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const mode = formData.get("mode");
  const { shops } = await collections();

  if (mode === "demo") {
    const { shop } = await requireShop();
    await shops.updateOne({ _id: shop._id }, { $set: { dataSource: { type: "demo" }, updatedAt: new Date() } });
    refresh();
    return { ok: true, message: "Switched to demo data." };
  }

  const result = await parseMongoForm(formData);
  if ("error" in result) return { fieldErrors: result.error, error: "Please fix the highlighted fields." };

  try {
    await testMongoConnection(result.config);
  } catch (err) {
    return { error: `Not saved. ${connectionError(err)}` };
  }

  const { uri, ...rest } = result.config;
  const dataSource: DataSourceConfig = {
    type: "mongodb",
    uriEncrypted: encryptSecret(uri),
    uriHint: connectionHint(uri),
    ...rest,
  };
  await shops.updateOne({ _id: result.shop._id }, { $set: { dataSource, updatedAt: new Date() } });
  refresh();
  return { ok: true, message: "Connected! Your bot now answers from your live store data." };
}

export async function resetDemoData(): Promise<void> {
  const { shop } = await requireShop();
  const { demoProducts, demoOrders } = await collections();
  await Promise.all([demoProducts.deleteMany({ shopId: shop._id }), demoOrders.deleteMany({ shopId: shop._id })]);
  await Promise.all([demoProducts.insertMany(demoProductsFor(shop._id)), demoOrders.insertMany(demoOrdersFor(shop._id))]);
  refresh();
}

/* ---------------- Tickets ---------------- */

export async function setTicketStatus(formData: FormData): Promise<void> {
  const { shop } = await requireShop();
  const id = String(formData.get("id") ?? "");
  const status = formData.get("status") === "resolved" ? "resolved" : "open";
  if (!ObjectId.isValid(id)) return;
  const { tickets } = await collections();
  // shopId in the filter makes sure owners can only touch their own tickets.
  await tickets.updateOne({ _id: new ObjectId(id), shopId: shop._id }, { $set: { status } });
  refresh();
}
