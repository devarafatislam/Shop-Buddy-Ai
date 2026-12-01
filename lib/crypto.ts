import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "@/lib/env";

/** AES-256-GCM. Output: base64(iv).base64(tag).base64(ciphertext) */
export function encryptSecret(plain: string): string {
  const key = Buffer.from(env().ENCRYPTION_KEY, "hex");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, data].map((b) => b.toString("base64")).join(".");
}

export function decryptSecret(payload: string): string {
  const key = Buffer.from(env().ENCRYPTION_KEY, "hex");
  const [iv, tag, data] = payload.split(".").map((p) => Buffer.from(p, "base64"));
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export function generatePublicKey(): string {
  return `sb_live_${randomBytes(16).toString("hex")}`;
}

/** Shows only the host of a connection string, e.g. "cluster0.abcd.mongodb.net". */
export function connectionHint(uri: string): string {
  try {
    const url = new URL(uri.replace(/^mongodb(\+srv)?:\/\//, "https://"));
    return url.host;
  } catch {
    return "custom connection";
  }
}
