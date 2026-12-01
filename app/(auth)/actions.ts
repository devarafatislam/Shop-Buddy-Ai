"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { ObjectId, MongoServerError } from "mongodb";
import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { createShop, DEMO_OWNER, getHouseShop } from "@/lib/shops";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";

export type AuthState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  shopName: z.string().trim().min(2, "Enter your store name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Include a letter")
    .regex(/[0-9]/, "Include a number"),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    out[key] ??= issue.message;
  }
  return out;
}

async function ipKey() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

async function startSession(userId: string) {
  const token = await signSession({ userId });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
}

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { name: raw.name ?? "", shopName: raw.shopName ?? "", email: raw.email ?? "" };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const limit = await rateLimit(`register:${await ipKey()}`, 5, 3600);
  if (!limit.ok) return { error: "Too many sign-ups from this network. Try again later.", values };

  const { users } = await collections();
  const { name, shopName, email, password } = parsed.data;
  const userId = new ObjectId();
  try {
    await users.insertOne({
      _id: userId,
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      createdAt: new Date(),
    });
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) {
      return { fieldErrors: { email: "An account with this email already exists" }, values };
    }
    throw err;
  }

  await createShop({ ownerId: userId, name: shopName });
  await startSession(userId.toHexString());
  redirect("/dashboard");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { email: raw.email ?? "" };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const { email, password } = parsed.data;
  const limit = await rateLimit(`login:${email}:${await ipKey()}`, 10, 900);
  if (!limit.ok) return { error: "Too many attempts. Please wait 15 minutes.", values };

  // The demo shop and its owner account are created on first use.
  if (email === DEMO_OWNER.email) await getHouseShop();

  const { users } = await collections();
  const user = await users.findOne({ email });
  // Compare even when the user doesn't exist so timing doesn't reveal accounts.
  const ok = await bcrypt.compare(
    password,
    user?.passwordHash ?? "$2b$12$9DS.6vRtmraxkew3W/FeVuN21w8Jpq4.6t7BVj79grOvsqfTZqoPC",
  );
  if (!user || !ok) return { error: "Incorrect email or password.", values };

  await startSession(user._id.toHexString());
  redirect("/dashboard");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
