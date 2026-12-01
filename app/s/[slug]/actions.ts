"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { MongoServerError, ObjectId } from "mongodb";
import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { getShopBySlug } from "@/lib/shops";
import { getDataSource } from "@/lib/datasource";
import { normalisePhone } from "@/lib/datasource/utils";
import { endCustomerSession, startCustomerSession } from "@/lib/auth/customer";
import { rateLimit } from "@/lib/rate-limit";

export type CustomerAuthState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
  needsOrderNumber?: boolean;
};

const DUMMY_HASH = "$2b$12$9DS.6vRtmraxkew3W/FeVuN21w8Jpq4.6t7BVj79grOvsqfTZqoPC";

/** "rahim@example.com" -> { email }, "+880 1711-000001" -> { phone: "01711000001" } */
function parseIdentifier(raw: string): { email?: string; phone?: string } | null {
  const v = raw.trim();
  if (v.includes("@")) {
    const email = v.toLowerCase();
    return z.string().email().safeParse(email).success ? { email } : null;
  }
  const phone = normalisePhone(v);
  return phone.length >= 8 && phone.length <= 15 ? { phone } : null;
}

async function ip() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function customerAuth(_prev: CustomerAuthState, formData: FormData): Promise<CustomerAuthState> {
  const mode = formData.get("mode") === "register" ? "register" : "login";
  const slug = String(formData.get("slug") ?? "");
  const identifier = String(formData.get("identifier") ?? "");
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const orderNumber = String(formData.get("orderNumber") ?? "").trim();
  const values = { identifier, name, orderNumber };

  const shop = await getShopBySlug(slug);
  if (!shop) return { error: "This store was not found." };

  const limit = await rateLimit(`cust:${mode}:${shop._id.toHexString()}:${await ip()}`, 15, 900);
  if (!limit.ok) return { error: "Too many attempts. Please wait a few minutes.", values };

  const contact = parseIdentifier(identifier);
  const fieldErrors: Record<string, string> = {};
  if (!contact) fieldErrors.identifier = "Enter a valid email or phone number";
  if (mode === "register") {
    if (name.length < 2) fieldErrors.name = "Enter your name";
    if (password.length < 8) fieldErrors.password = "At least 8 characters";
  } else if (!password) {
    fieldErrors.password = "Enter your password";
  }
  if (Object.keys(fieldErrors).length || !contact) return { fieldErrors, values };

  const { customers } = await collections();
  const filter = contact.email
    ? { shopId: shop._id, email: contact.email }
    : { shopId: shop._id, phone: contact.phone };

  if (mode === "login") {
    const customer = await customers.findOne(filter);
    const ok = await bcrypt.compare(password, customer?.passwordHash ?? DUMMY_HASH);
    if (!customer || !ok) return { error: "Incorrect email/phone or password.", values };
    await customers.updateOne({ _id: customer._id }, { $set: { lastLoginAt: new Date() } });
    await startCustomerSession(shop._id, customer._id);
    redirect(`/s/${shop.slug}`);
  }

  // Register. If this email/phone already has orders in the store, ask for one of
  // the order numbers so nobody can open an account on someone else's email.
  const existingOrders = await getDataSource(shop)
    .listOrdersByContact(contact, 50)
    .catch(() => []);
  if (existingOrders.length > 0) {
    const owns = existingOrders.some((o) => o.orderNumber.toLowerCase() === orderNumber.toLowerCase());
    if (!owns) {
      return {
        needsOrderNumber: true,
        values,
        fieldErrors: {
          orderNumber: orderNumber
            ? "That order number doesn't match this email/phone."
            : "We found previous orders for this email/phone. Enter one of your order numbers to confirm it's you.",
        },
      };
    }
  }

  const id = new ObjectId();
  try {
    await customers.insertOne({
      _id: id,
      shopId: shop._id,
      name: name.slice(0, 80),
      ...contact,
      passwordHash: await bcrypt.hash(password, 12),
      createdAt: new Date(),
      lastLoginAt: new Date(),
    });
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) {
      return { fieldErrors: { identifier: "An account already exists — sign in instead." }, values };
    }
    throw err;
  }
  await startCustomerSession(shop._id, id);
  redirect(`/s/${shop.slug}`);
}

export async function customerLogout(formData: FormData) {
  const shop = await getShopBySlug(String(formData.get("slug") ?? ""));
  if (shop) await endCustomerSession(shop._id);
  redirect(shop ? `/s/${shop.slug}` : "/");
}
