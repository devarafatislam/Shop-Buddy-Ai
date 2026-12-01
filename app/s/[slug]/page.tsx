import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { DEMO_CUSTOMER, getShopBySlug, publicShopConfig } from "@/lib/shops";
import { getCurrentCustomer } from "@/lib/auth/customer";
import { getDataSource, type Order } from "@/lib/datasource";
import type { ShopDoc } from "@/lib/db/types";
import { ChatPanel } from "@/components/chat/chat-panel";
import { CustomerAuth } from "./customer-auth";
import { customerLogout } from "./actions";

export const metadata: Metadata = { title: "Customer support", robots: { index: false } };

// Reads the customer's session cookie on every request.
export const instant = false;

/** A shop's customer portal: customers sign in with email/phone and chat with the shop's bot. */
export default function CustomerPortalPage({ params }: PageProps<"/s/[slug]">) {
  return (
    <div className="flex min-h-dvh flex-col bg-zinc-100 text-zinc-900">
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <span className="size-8 animate-spin rounded-full border-4 border-zinc-300 border-t-zinc-600" />
          </div>
        }
      >
        <Portal params={params} />
      </Suspense>
      <footer className="py-4 text-center text-xs text-zinc-400">
        Powered by{" "}
        <Link href="/" className="font-semibold hover:text-zinc-600">
          ShopBuddy AI
        </Link>
      </footer>
    </div>
  );
}

async function Portal({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connection();
  const shop = await getShopBySlug(slug);
  if (!shop) notFound();

  const customer = await getCurrentCustomer(shop);
  if (!customer) {
    return (
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[700px] -translate-x-1/2 rounded-full opacity-25 blur-[110px]"
          style={{ background: shop.bot.accentColor }}
        />
        <div className="relative">
          <CustomerAuth
            slug={shop.slug}
            shopName={shop.name}
            botName={shop.bot.name}
            accentColor={shop.bot.accentColor}
            demo={shop.isHouse ? { email: DEMO_CUSTOMER.email, password: DEMO_CUSTOMER.password } : null}
          />
        </div>
      </main>
    );
  }

  const orders = await getDataSource(shop)
    .listOrdersByContact({ email: customer.email, phone: customer.phone }, 6)
    .catch(() => [] as Order[]);
  const config = publicShopConfig(shop);
  const firstName = customer.name.split(" ")[0];

  return (
    <div style={{ "--sb-accent": shop.bot.accentColor } as CSSProperties} className="flex flex-1 flex-col">
      <header className="border-b border-black/5 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <div className="flex size-9 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ background: shop.bot.accentColor }}>
            {shop.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold leading-tight">{shop.name}</p>
            <p className="truncate text-xs text-zinc-500">Customer support</p>
          </div>
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium">{customer.name}</p>
            <p className="text-xs text-zinc-500">{customer.email ?? customer.phone}</p>
          </div>
          <form action={customerLogout}>
            <input type="hidden" name="slug" value={shop.slug} />
            <button className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_320px]">
        <div className="h-[min(760px,calc(100dvh-9.5rem))] min-h-[480px] overflow-hidden rounded-3xl border border-black/5 shadow-xl shadow-black/5">
          <ChatPanel
            config={{
              ...config,
              bot: {
                ...config.bot,
                greeting: `Hi ${firstName}! 👋 I'm ${config.bot.name}. I can see your orders, so just ask: "where is my order?", returns, refunds or product questions.`,
                suggestions: ["Show my orders", "Where is my latest order?", "I want to return an item"],
              },
            }}
            source="portal"
            persist
            storageScope={customer.id}
          />
        </div>

        <aside className="space-y-4">
          <section className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Your recent orders</h2>
            {orders.length === 0 ? (
              <p className="mt-3 text-sm text-zinc-500">
                No orders found for {customer.email ?? customer.phone} yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {orders.map((o) => (
                  <OrderRow key={o.orderNumber} order={o} currency={shop.currency} />
                ))}
              </ul>
            )}
          </section>
          <ShopInfo shop={shop} />
        </aside>
      </main>
    </div>
  );
}

const STATUS: Record<string, string> = {
  delivered: "bg-emerald-500/15 text-emerald-700",
  shipped: "bg-sky-500/15 text-sky-700",
  processing: "bg-violet-500/15 text-violet-700",
  pending: "bg-amber-500/15 text-amber-700",
  cancelled: "bg-rose-500/15 text-rose-700",
};

function OrderRow({ order, currency }: { order: Order; currency: string }) {
  const total =
    order.total == null
      ? ""
      : new Intl.NumberFormat("en-US", { style: "currency", currency }).format(order.total);
  return (
    <li className="rounded-2xl border border-black/5 bg-zinc-50 px-3.5 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold">{order.orderNumber}</span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${STATUS[order.status.toLowerCase()] ?? "bg-zinc-200 text-zinc-700"}`}>
          {order.status}
        </span>
      </div>
      <p className="mt-1 truncate text-xs text-zinc-600">{order.items.map((i) => i.name).join(", ") || "—"}</p>
      <p className="mt-1 flex justify-between text-xs text-zinc-400">
        <span>{order.eta ? `ETA ${order.eta}` : ""}</span>
        <span className="font-medium text-zinc-700">{total}</span>
      </p>
    </li>
  );
}

function ShopInfo({ shop }: { shop: ShopDoc }) {
  if (!shop.bot.instructions.trim() && !shop.website) return null;
  return (
    <section className="rounded-3xl border border-black/5 bg-white p-5 text-sm shadow-sm">
      <h2 className="font-semibold">Store info</h2>
      {shop.bot.instructions.trim() && (
        <p className="mt-2 line-clamp-[8] whitespace-pre-line text-zinc-600">{shop.bot.instructions.trim()}</p>
      )}
      {shop.website && (
        <a href={shop.website} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-medium text-[color:var(--sb-accent)] hover:underline">
          Visit store →
        </a>
      )}
    </section>
  );
}
