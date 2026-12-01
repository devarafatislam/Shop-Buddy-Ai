import "server-only";
import type { Document, Filter, MongoClient } from "mongodb";
import { connectMongo } from "@/lib/db/connect";
import type { OrderFieldMap, ProductFieldMap } from "@/lib/db/types";
import type { Order, Product, ShopDataSource } from "@/lib/datasource/types";
import {
  asDateString,
  asNumber,
  asString,
  escapeRegex,
  normaliseItems,
  phoneTailRegex,
  pick,
} from "@/lib/datasource/utils";

/**
 * Connects to a shop's own MongoDB (their production store) using the field
 * mapping they configured. Read-only: the bot never writes to a shop's database.
 */
const MAX_CLIENTS = 50;
const globalForTenants = globalThis as unknown as {
  __tenantClients?: Map<string, Promise<MongoClient>>;
};
const clients = (globalForTenants.__tenantClients ??= new Map());

async function tenantClient(uri: string): Promise<MongoClient> {
  const existing = clients.get(uri);
  if (existing) {
    // refresh LRU position
    clients.delete(uri);
    clients.set(uri, existing);
    return existing;
  }
  if (clients.size >= MAX_CLIENTS) {
    const [oldestUri, oldest] = clients.entries().next().value as [string, Promise<MongoClient>];
    clients.delete(oldestUri);
    oldest.then((c) => c.close()).catch(() => {});
  }
  const promise = connectMongo(uri, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 8_000,
    connectTimeoutMS: 8_000,
    appName: "shopbuddy-tenant",
  }).catch((err) => {
      clients.delete(uri);
      throw err;
    });
  clients.set(uri, promise);
  return promise;
}

export interface MongoSourceOptions {
  uri: string;
  dbName: string;
  products: { collection: string; fields: ProductFieldMap };
  orders: { collection: string; fields: OrderFieldMap };
}

export function mongoDataSource(opts: MongoSourceOptions): ShopDataSource {
  const pf = opts.products.fields;
  const of = opts.orders.fields;

  async function db() {
    return (await tenantClient(opts.uri)).db(opts.dbName);
  }

  function toProduct(d: Document): Product {
    const stock = asNumber(pick(d, pf.stock));
    return {
      id: asString(d._id),
      sku: asString(pick(d, pf.sku)),
      name: asString(pick(d, pf.name)) || "Unnamed product",
      description: asString(pick(d, pf.description)).slice(0, 400),
      price: asNumber(pick(d, pf.price)),
      stock,
      inStock: stock == null ? true : stock > 0,
      category: asString(pick(d, pf.category)),
      image: asString(pick(d, pf.image)) || undefined,
      url: asString(pick(d, pf.url)) || undefined,
    };
  }

  return {
    async searchProducts({ query, category, maxPrice, limit = 8 }) {
      const col = (await db()).collection(opts.products.collection);
      const and: Filter<Document>[] = [];
      if (query?.trim()) {
        const words = query.trim().split(/\s+/).slice(0, 6).map(escapeRegex);
        const rx = new RegExp(words.join("|"), "i");
        and.push({
          $or: [pf.name, pf.description, pf.category, pf.sku]
            .filter(Boolean)
            .map((f) => ({ [f]: rx })),
        });
      }
      if (category && pf.category) {
        and.push({ [pf.category]: new RegExp(`^${escapeRegex(category)}$`, "i") });
      }
      if (maxPrice != null && pf.price) and.push({ [pf.price]: { $lte: maxPrice } });
      const docs = await col
        .find(and.length ? { $and: and } : {})
        .limit(limit)
        .maxTimeMS(5_000)
        .toArray();
      return docs.map(toProduct);
    },

    async listCategories() {
      if (!pf.category) return [];
      const col = (await db()).collection(opts.products.collection);
      const values = await col.distinct(pf.category, {}, { maxTimeMS: 5_000 });
      return values.map(asString).filter(Boolean).slice(0, 50).sort();
    },

    async getOrder(orderNumber) {
      const col = (await db()).collection(opts.orders.collection);
      const trimmed = orderNumber.trim();
      const candidates: unknown[] = [trimmed, new RegExp(`^${escapeRegex(trimmed)}$`, "i")];
      const asNum = Number(trimmed.replace(/^#/, ""));
      if (Number.isFinite(asNum)) candidates.push(asNum);
      const d = await col.findOne(
        { $or: candidates.map((v) => ({ [of.orderNumber]: v })) },
        { maxTimeMS: 5_000 },
      );
      return d ? toOrder(d) : null;
    },

    async listOrdersByContact({ email, phone }, limit = 10) {
      const or: Filter<Document>[] = [];
      if (email && of.email) or.push({ [of.email]: new RegExp(`^${escapeRegex(email.trim())}$`, "i") });
      const rx = phone && of.phone ? phoneTailRegex(phone) : null;
      if (rx) or.push({ [of.phone]: rx });
      if (!or.length) return [];
      const col = (await db()).collection(opts.orders.collection);
      const cursor = col.find({ $or: or }).limit(limit).maxTimeMS(5_000);
      if (of.createdAt) cursor.sort({ [of.createdAt]: -1 });
      return (await cursor.toArray()).map(toOrder);
    },
  };

  function toOrder(d: Document): Order {
      return {
        orderNumber: asString(pick(d, of.orderNumber)),
        email: asString(pick(d, of.email)),
        phone: asString(pick(d, of.phone)),
        status: asString(pick(d, of.status)) || "unknown",
        total: asNumber(pick(d, of.total)),
        items: normaliseItems(pick(d, of.items)),
        eta: asString(pick(d, of.eta)) || null,
        createdAt: asDateString(pick(d, of.createdAt)),
      };
  }
}

/** Used by the dashboard "Test connection" button. */
export async function testMongoConnection(opts: MongoSourceOptions) {
  const client = await connectMongo(opts.uri, {
    serverSelectionTimeoutMS: 8_000,
    connectTimeoutMS: 8_000,
  });
  try {
    const db = client.db(opts.dbName);
    const [products, orders, sampleProduct] = await Promise.all([
      db.collection(opts.products.collection).estimatedDocumentCount(),
      db.collection(opts.orders.collection).estimatedDocumentCount(),
      db.collection(opts.products.collection).findOne({}, { maxTimeMS: 5_000 }),
    ]);
    return {
      products,
      orders,
      sampleProductName: sampleProduct
        ? asString(pick(sampleProduct, opts.products.fields.name)) || null
        : null,
      sampleFields: sampleProduct ? Object.keys(sampleProduct).slice(0, 25) : [],
    };
  } finally {
    await client.close().catch(() => {});
  }
}
