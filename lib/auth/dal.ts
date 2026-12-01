import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";
import type { ShopDoc } from "@/lib/db/types";

export type CurrentUser = { id: string; name: string; email: string };

/** Data Access Layer: the only place that turns the session cookie into a user. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session || !ObjectId.isValid(session.userId)) return null;

  const { users } = await collections();
  const user = await users.findOne(
    { _id: new ObjectId(session.userId) },
    { projection: { name: 1, email: 1 } },
  );
  if (!user) return null;
  return { id: user._id.toHexString(), name: user.name, email: user.email };
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** The signed-in owner's shop. Every dashboard read/write goes through this. */
export const requireShop = cache(async (): Promise<{ user: CurrentUser; shop: ShopDoc }> => {
  const user = await requireUser();
  const { shops } = await collections();
  const shop = await shops.findOne({ ownerId: new ObjectId(user.id) });
  if (!shop) redirect("/login");
  return { user, shop };
});
