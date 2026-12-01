import "server-only";
import type { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { PLAN_LIMITS, type Plan } from "@/lib/db/types";

/**
 * Fixed-window rate limit stored in MongoDB, so it holds across serverless
 * instances. Expired windows are removed by a TTL index.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const { rateLimits } = await collections();
  const windowStart = Math.floor(Date.now() / 1000 / windowSeconds) * windowSeconds;
  const id = `${key}:${windowStart}`;
  const doc = await rateLimits.findOneAndUpdate(
    { _id: id },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date((windowStart + windowSeconds) * 1000) },
    },
    { upsert: true, returnDocument: "after" },
  );
  const count = doc?.count ?? 1;
  return {
    ok: count <= limit,
    remaining: Math.max(0, limit - count),
    resetAt: (windowStart + windowSeconds) * 1000,
  };
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

/** Counts one bot reply against the shop's monthly plan quota. */
export async function consumeMessageQuota(shopId: ObjectId, plan: Plan) {
  const { usage } = await collections();
  const month = currentMonth();
  const doc = await usage.findOneAndUpdate(
    { _id: `${shopId.toHexString()}:${month}` },
    { $inc: { messages: 1 }, $setOnInsert: { shopId, month } },
    { upsert: true, returnDocument: "after" },
  );
  const used = doc?.messages ?? 1;
  const limit = PLAN_LIMITS[plan].monthlyMessages;
  return { ok: used <= limit, used, limit };
}

export async function getMonthlyUsage(shopId: ObjectId) {
  const { usage } = await collections();
  const doc = await usage.findOne({ _id: `${shopId.toHexString()}:${currentMonth()}` });
  return doc?.messages ?? 0;
}
