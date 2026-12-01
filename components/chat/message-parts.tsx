"use client";

import type { UIMessage } from "ai";
import type { Product, OrderItem } from "@/lib/datasource/types";
import { Markdown } from "@/components/chat/markdown";

type Props = {
  message: UIMessage;
  onApprovalResponse?: (approvalId: string, approved: boolean) => void;
};

function money(value: number | null | undefined, currency = "USD") {
  if (value == null) return "—";
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
  } catch {
    return `${value} ${currency}`;
  }
}

function Pending({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
      <span className="sb-spinner" />
      {label}
    </div>
  );
}

function Note({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`rounded-xl border px-3 py-2 text-xs ${
        ok
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
      }`}
    >
      {children}
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  delivered: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  shipped: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
  processing: "bg-violet-500/15 text-violet-600 dark:text-violet-300",
  pending: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  cancelled: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
  refunded: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300",
};

function ProductCards({ products, currency }: { products: Product[]; currency: string }) {
  if (!products.length) return <Note ok={false}>No matching products found.</Note>;
  return (
    <div className="sb-scroll -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
      {products.map((p) => {
        const Card = p.url ? "a" : "div";
        return (
          <Card
            key={p.id}
            {...(p.url ? { href: p.url, target: "_blank", rel: "noopener noreferrer" } : {})}
            className="w-44 shrink-0 snap-start overflow-hidden rounded-xl border border-black/5 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-zinc-900"
          >
            <div className="flex h-20 items-center justify-center bg-gradient-to-br from-[color:var(--sb-accent)]/20 to-[color:var(--sb-accent)]/5">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-2xl font-semibold text-[color:var(--sb-accent)]">
                  {p.name.slice(0, 1)}
                </span>
              )}
            </div>
            <div className="space-y-1 p-2.5">
              <p className="line-clamp-2 text-xs font-semibold leading-snug">{p.name}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[color:var(--sb-accent)]">
                  {money(p.price, currency)}
                </span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                    p.inStock
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                      : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                  }`}
                >
                  {p.inStock ? (p.stock != null && p.stock < 10 ? `Only ${p.stock} left` : "In stock") : "Sold out"}
                </span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

type OrderOutput = {
  error?: string;
  currency: string;
  orderNumber: string;
  status: string;
  eta: string | null;
  total: number | null;
  items: OrderItem[];
};

const STEPS = ["pending", "processing", "shipped", "delivered"];

function OrderCard({ o }: { o: OrderOutput }) {
  const step = STEPS.indexOf(o.status.toLowerCase());
  return (
    <div className="space-y-3 rounded-xl border border-black/5 bg-white p-3 text-xs shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <span className="font-mono font-semibold">{o.orderNumber}</span>
        <span className={`rounded-full px-2 py-0.5 font-medium capitalize ${STATUS_STYLES[o.status.toLowerCase()] ?? STATUS_STYLES.refunded}`}>
          {o.status}
        </span>
      </div>
      {step >= 0 && (
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={`h-1.5 rounded-full ${i <= step ? "bg-[color:var(--sb-accent)]" : "bg-zinc-200 dark:bg-zinc-700"}`} />
              <p className={`mt-1 text-[10px] capitalize ${i <= step ? "text-zinc-700 dark:text-zinc-200" : "text-zinc-400"}`}>{s}</p>
            </div>
          ))}
        </div>
      )}
      <ul className="space-y-1">
        {o.items.map((item, i) => (
          <li key={i} className="flex justify-between gap-2">
            <span className="truncate">
              {item.qty}× {item.name}
            </span>
            <span className="text-zinc-500">{money(item.price, o.currency)}</span>
          </li>
        ))}
      </ul>
      <div className="flex justify-between border-t border-black/5 pt-2 font-semibold dark:border-white/10">
        <span>{o.eta ? `ETA: ${o.eta}` : "Total"}</span>
        <span>{money(o.total, o.currency)}</span>
      </div>
    </div>
  );
}

export function MessageParts({ message, onApprovalResponse }: Props) {
  return message.parts.map((part, index) => {
    switch (part.type) {
      case "text":
        return part.text ? <Markdown key={index} text={part.text} /> : null;

      case "tool-searchProducts": {
        if (part.state !== "output-available") return <Pending key={index} label="Searching the catalogue…" />;
        const out = part.output as { error?: string; currency: string; products: Product[] };
        if (out.error) return <Note key={index} ok={false}>{out.error}</Note>;
        return <ProductCards key={index} products={out.products} currency={out.currency} />;
      }

      case "tool-listCategories":
        return part.state === "output-available" ? null : <Pending key={index} label="Checking categories…" />;

      case "tool-trackOrder": {
        if (part.state !== "output-available") return <Pending key={index} label="Looking up your order…" />;
        const out = part.output as OrderOutput;
        if (out.error) return <Note key={index} ok={false}>Order not found — please check the details.</Note>;
        return <OrderCard key={index} o={out} />;
      }

      case "tool-getMyOrders": {
        if (part.state !== "output-available") return <Pending key={index} label="Loading your orders…" />;
        const out = part.output as { error?: string; currency: string; orders: Omit<OrderOutput, "currency">[] };
        if (out.error) return <Note key={index} ok={false}>{out.error}</Note>;
        if (!out.orders.length) return <Note key={index} ok={false}>No orders found on your account yet.</Note>;
        return (
          <div key={index} className="space-y-2">
            {out.orders.map((o) => (
              <OrderCard key={o.orderNumber} o={{ ...o, currency: out.currency }} />
            ))}
          </div>
        );
      }

      case "tool-requestRefund": {
        if (part.state === "approval-requested") {
          const input = part.input as { orderNumber: string; reason: string };
          return (
            <div key={index} className="space-y-2 rounded-xl border border-[color:var(--sb-accent)]/30 bg-[color:var(--sb-accent)]/5 p-3 text-xs">
              <p className="font-semibold">Submit a refund request?</p>
              <p className="text-zinc-600 dark:text-zinc-300">
                Order <span className="font-mono">{input.orderNumber}</span> — “{input.reason}”
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => onApprovalResponse?.(part.approval.id, true)}
                  className="rounded-lg bg-[color:var(--sb-accent)] px-3 py-1.5 font-medium text-white transition hover:opacity-90"
                >
                  Yes, submit
                </button>
                <button
                  onClick={() => onApprovalResponse?.(part.approval.id, false)}
                  className="rounded-lg border border-zinc-300 px-3 py-1.5 font-medium transition hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          );
        }
        if (part.state === "output-denied") return <Note key={index} ok={false}>Refund request cancelled.</Note>;
        if (part.state === "output-available") {
          const out = part.output as { error?: string; reference?: string };
          return out.error ? (
            <Note key={index} ok={false}>{out.error}</Note>
          ) : (
            <Note key={index} ok>Refund request submitted · Ref #{out.reference}</Note>
          );
        }
        return <Pending key={index} label="Preparing refund request…" />;
      }

      case "tool-talkToHuman":
        return part.state === "output-available" ? (
          <Note key={index} ok>Handed over to the store team ✓</Note>
        ) : (
          <Pending key={index} label="Contacting the team…" />
        );

      default:
        return null;
    }
  });
}
