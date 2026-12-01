import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { env } from "@/lib/env";
import { collections } from "@/lib/db/collections";
import type { ShopDoc } from "@/lib/db/types";

/**
 * Shop customers have their own session, separate from shop owners.
 * One cookie per shop, so a customer of shop A is never signed in to shop B.
 */
const TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export function customerCookieName(shopId: ObjectId) {
  return `sb_cust_${shopId.toHexString()}`;
}

export type CurrentCustomer = { id: string; name: string; email?: string; phone?: string };

function key() {
  return new TextEncoder().encode(env().AUTH_SECRET);
}

export async function startCustomerSession(shopId: ObjectId, customerId: ObjectId) {
  const token = await new SignJWT({ typ: "customer", cid: customerId.toHexString(), sid: shopId.toHexString() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TTL_SECONDS}s`)
    .sign(key());
  (await cookies()).set(customerCookieName(shopId), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function endCustomerSession(shopId: ObjectId) {
  (await cookies()).delete(customerCookieName(shopId));
}

/** The signed-in customer of this shop, or null. Reads the cookie, verifies it, loads the account. */
export async function getCurrentCustomer(shop: ShopDoc): Promise<CurrentCustomer | null> {
  const token = (await cookies()).get(customerCookieName(shop._id))?.value;
  if (!token) return null;
  let cid: string;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.typ !== "customer" || payload.sid !== shop._id.toHexString() || typeof payload.cid !== "string") {
      return null;
    }
    cid = payload.cid;
  } catch {
    return null;
  }
  if (!ObjectId.isValid(cid)) return null;
  const { customers } = await collections();
  const c = await customers.findOne(
    { _id: new ObjectId(cid), shopId: shop._id },
    { projection: { name: 1, email: 1, phone: 1 } },
  );
  return c ? { id: c._id.toHexString(), name: c.name, email: c.email, phone: c.phone } : null;
}
