import type { Metadata } from "next";
import Link from "next/link";
import { requireShop } from "@/lib/auth/dal";
import { collections } from "@/lib/db/collections";
import { getMonthlyUsage } from "@/lib/rate-limit";
import { PLAN_LIMITS } from "@/lib/db/types";
import { daysAgo } from "@/lib/time";
import { Card, CardTitle, PageHeader } from "@/components/dashboard/page-header";
import { setTicketStatus } from "./actions";

// Reads the signed-in session on every request.
export const instant = false;

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const { user, shop } = await requireShop();
  const { conversations, tickets } = await collections();
  const weekAgo = daysAgo(7);

  const [used, totalConvos, weekConvos, openTickets, recentTickets, recentConvos] = await Promise.all([
    getMonthlyUsage(shop._id),
    conversations.countDocuments({ shopId: shop._id }),
    conversations.countDocuments({ shopId: shop._id, createdAt: { $gte: weekAgo } }),
    tickets.countDocuments({ shopId: shop._id, status: "open" }),
    tickets.find({ shopId: shop._id }).sort({ createdAt: -1 }).limit(6).toArray(),
    conversations
      .find({ shopId: shop._id }, { projection: { firstUserMessage: 1, messageCount: 1, lastMessageAt: 1, source: 1 } })
      .sort({ lastMessageAt: -1 })
      .limit(5)
      .toArray(),
  ]);

  const limit = PLAN_LIMITS[shop.plan].monthlyMessages;
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const checklist = [
    { done: true, label: "Create your store", href: "/dashboard" },
    { done: shop.bot.instructions.trim().length > 0, label: "Add store policies to the bot", href: "/dashboard/bot" },
    { done: shop.dataSource.type === "mongodb", label: "Connect your real database", href: "/dashboard/data" },
    { done: shop.allowedDomains.length > 0, label: "Lock the widget to your domain", href: "/dashboard/install" },
    { done: totalConvos > 0, label: "Have your first conversation", href: "/dashboard/playground" },
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  return (
    <>
      <PageHeader
        title={`Hi ${user.name.split(" ")[0]} 👋`}
        description={`Here's how ${shop.name}'s assistant is doing.`}
        actions={
          <Link href="/dashboard/playground" className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:brightness-110">
            Test your bot
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Messages this month" value={used.toLocaleString("en-US")} sub={`of ${limit.toLocaleString("en-US")}`}>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: `${pct}%` }} />
          </div>
        </Stat>
        <Stat label="Conversations" value={totalConvos.toLocaleString("en-US")} sub={`${weekConvos} in the last 7 days`} />
        <Stat label="Open tickets" value={String(openTickets)} sub="refunds & handoffs" />
        <Stat
          label="Data source"
          value={shop.dataSource.type === "mongodb" ? "Live DB" : "Demo"}
          sub={shop.dataSource.type === "mongodb" ? shop.dataSource.uriHint : "connect your store →"}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardTitle description="Refund requests and human handoffs created by the bot.">Tickets</CardTitle>
          {recentTickets.length === 0 ? (
            <Empty>No tickets yet. When a customer asks for a refund or a human, it shows up here.</Empty>
          ) : (
            <ul className="divide-y divide-black/5 dark:divide-white/10">
              {recentTickets.map((t) => (
                <li key={t._id.toHexString()} className="flex items-start gap-3 py-3">
                  <span className={`mt-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${t.kind === "refund" ? "bg-amber-500/15 text-amber-600 dark:text-amber-300" : "bg-sky-500/15 text-sky-600 dark:text-sky-300"}`}>
                    {t.kind === "refund" ? "Refund" : "Handoff"}
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium">
                      {t.orderNumber ? <span className="font-mono">{t.orderNumber} · </span> : null}
                      {t.customerEmail}
                    </p>
                    <p className="line-clamp-2 text-zinc-500">{t.reason}</p>
                    <p className="mt-0.5 text-xs text-zinc-400">{t.createdAt.toLocaleString("en-GB")}</p>
                  </div>
                  <form action={setTicketStatus}>
                    <input type="hidden" name="id" value={t._id.toHexString()} />
                    <input type="hidden" name="status" value={t.status === "open" ? "resolved" : "open"} />
                    <button className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${t.status === "open" ? "bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900" : "border border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/5"}`}>
                      {t.status === "open" ? "Resolve" : "Reopen"}
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardTitle description={`${doneCount} of ${checklist.length} done`}>Setup checklist</CardTitle>
          <ul className="space-y-1">
            {checklist.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition hover:bg-zinc-50 dark:hover:bg-white/5">
                  <span className={`flex size-5 items-center justify-center rounded-full ${c.done ? "bg-emerald-500 text-white" : "border-2 border-zinc-300 dark:border-zinc-600"}`}>
                    {c.done && <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3.5"><path d="m5 12 5 5L20 7" /></svg>}
                  </span>
                  <span className={c.done ? "text-zinc-400 line-through" : ""}>{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex items-center justify-between">
          <CardTitle>Recent conversations</CardTitle>
          <Link href="/dashboard/conversations" className="mb-5 text-sm font-medium text-violet-600 hover:underline">View all</Link>
        </div>
        {recentConvos.length === 0 ? (
          <Empty>No conversations yet — try the playground.</Empty>
        ) : (
          <ul className="divide-y divide-black/5 dark:divide-white/10">
            {recentConvos.map((c) => (
              <li key={c._id.toHexString()}>
                <Link href={`/dashboard/conversations?id=${c._id.toHexString()}`} className="flex items-center justify-between gap-4 py-3 text-sm hover:text-violet-600">
                  <span className="truncate">{c.firstUserMessage || "(no text)"}</span>
                  <span className="shrink-0 text-xs text-zinc-400">
                    {c.messageCount ?? 0} msgs · {c.lastMessageAt.toLocaleDateString("en-GB")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function Stat({ label, value, sub, children }: { label: string; value: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      {sub && <p className="mt-0.5 truncate text-xs text-zinc-500">{sub}</p>}
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center text-sm text-zinc-500 dark:border-white/10">{children}</p>;
}
