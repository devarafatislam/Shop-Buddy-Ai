/** "+880 1711-000001" -> "01711000001". Keeps other countries' digits as-is. */
export function normalisePhone(input: string): string {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("880") && d.length === 13) d = d.slice(2);
  return d;
}

/** Regex that matches a stored phone in any common format by its last 8 digits. */
export function phoneTailRegex(phone: string): RegExp | null {
  const d = normalisePhone(phone);
  if (d.length < 6) return null;
  const tail = d.slice(-8).split("").join(String.raw`\D*`);
  return new RegExp(`${tail}$`);
}

export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Reads "a.b.c" from a document. */
export function pick(doc: unknown, path: string): unknown {
  if (!path) return undefined;
  let cur: unknown = doc;
  for (const key of path.split(".")) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

export function asString(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "object" && "toHexString" in (v as object)) {
    return (v as { toHexString(): string }).toHexString();
  }
  return String(v);
}

export function asNumber(v: unknown): number | null {
  if (v == null || v === "") return null;
  // Decimal128 and similar expose toString()
  const n = typeof v === "number" ? v : Number(asString(v));
  return Number.isFinite(n) ? n : null;
}

export function asDateString(v: unknown): string | null {
  if (v == null) return null;
  const d = v instanceof Date ? v : new Date(asString(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Normalise an order's items array whatever the key names are. */
export function normaliseItems(v: unknown) {
  if (!Array.isArray(v)) return [];
  return v.slice(0, 50).map((raw) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    return {
      name: asString(r.name ?? r.title ?? r.productName ?? r.product ?? r.sku ?? "Item"),
      qty: asNumber(r.qty ?? r.quantity ?? r.count) ?? 1,
      price: asNumber(r.price ?? r.unitPrice ?? r.amount),
    };
  });
}
