import type { Db, MongoClient } from "mongodb";
import { connectMongo } from "@/lib/db/connect";
import { env } from "@/lib/env";

/**
 * Platform database (MongoDB Atlas). One client per server process.
 * In development the client is stored on globalThis so hot reloads don't open new pools.
 */
const globalForMongo = globalThis as unknown as {
  __shopbuddyMongo?: Promise<MongoClient>;
  __shopbuddyIndexes?: Promise<void>;
};

function getClient(): Promise<MongoClient> {
  if (!globalForMongo.__shopbuddyMongo) {
    globalForMongo.__shopbuddyMongo = connectMongo(env().MONGODB_URI, {
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 10_000,
      appName: "shopbuddy",
    }).catch((err) => {
      globalForMongo.__shopbuddyMongo = undefined;
      throw err;
    });
  }
  return globalForMongo.__shopbuddyMongo;
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  const db = client.db(env().MONGODB_DB);
  if (!globalForMongo.__shopbuddyIndexes) {
    globalForMongo.__shopbuddyIndexes = ensureIndexes(db).catch((err) => {
      globalForMongo.__shopbuddyIndexes = undefined;
      console.error("[mongo] index creation failed", err);
    });
  }
  await globalForMongo.__shopbuddyIndexes;
  return db;
}

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("shops").createIndex({ publicKey: 1 }, { unique: true }),
    db.collection("shops").createIndex({ ownerId: 1 }),
    db.collection("shops").createIndex({ slug: 1 }, { unique: true, sparse: true }),
    db.collection("customers").createIndex(
      { shopId: 1, email: 1 },
      { unique: true, partialFilterExpression: { email: { $type: "string" } } },
    ),
    db.collection("customers").createIndex(
      { shopId: 1, phone: 1 },
      { unique: true, partialFilterExpression: { phone: { $type: "string" } } },
    ),
    db.collection("shops").createIndex({ isHouse: 1 }, { sparse: true }),
    db.collection("demo_products").createIndex({ shopId: 1, sku: 1 }, { unique: true }),
    db.collection("demo_orders").createIndex({ shopId: 1, orderNumber: 1 }, { unique: true }),
    db.collection("conversations").createIndex({ shopId: 1, lastMessageAt: -1 }),
    db.collection("conversations").createIndex({ shopId: 1, visitorId: 1 }),
    db.collection("tickets").createIndex({ shopId: 1, createdAt: -1 }),
    db.collection("rate_limits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
}
