import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/mongo";

/**
 * 1. Optimistic auth redirects (the real check happens again in the Data Access Layer).
 * 2. Domain lock for the widget: /embed/[key] may only be framed by the shop's allowed domains.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/embed/")) {
    const key = decodeURIComponent(pathname.split("/")[2] ?? "");
    const ancestors = await frameAncestorsFor(key);
    const res = NextResponse.next();
    res.headers.set("Content-Security-Policy", `frame-ancestors ${ancestors}`);
    return res;
  }

  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/dashboard") && !session) {
    const url = new URL("/login", request.url);
    return NextResponse.redirect(url);
  }
  if ((pathname === "/login" || pathname === "/register") && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register", "/embed/:path*"],
};

/* ---------- frame-ancestors lookup with a short in-memory cache ---------- */

const CACHE_TTL_MS = 60_000;
const cache = new Map<string, { value: string; expires: number }>();

async function frameAncestorsFor(key: string): Promise<string> {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;

  let value = "'self'";
  try {
    const db = await getDb();
    const shop = await db
      .collection<{ publicKey: string; allowedDomains?: string[] }>("shops")
      .findOne({ publicKey: key }, { projection: { allowedDomains: 1 } });
    const domains = shop?.allowedDomains ?? [];
    // No domains configured yet = test mode, any site may embed.
    value = !shop
      ? "'self'"
      : domains.length === 0
        ? "*"
        : ["'self'", ...domains.flatMap((d) => [`https://${d}`, `http://${d}`])].join(" ");
  } catch (err) {
    console.error("[proxy] frame-ancestors lookup failed", err);
    return "'self'";
  }

  if (cache.size > 5000) cache.clear();
  cache.set(key, { value, expires: Date.now() + CACHE_TTL_MS });
  return value;
}
