import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ObjectId } from "mongodb";
import { requireShop } from "@/lib/auth/dal";
import { collections } from "@/lib/db/collections";
import { Card, PageHeader } from "@/components/dashboard/page-header";
import { MessageParts } from "@/components/chat/message-parts";

// Reads the signed-in session on every request.
export const instant = false;

export const metadata: Metadata = { title: "Conversations" };

const PAGE_SIZE = 25;

export default async function ConversationsPage({ searchParams }: PageProps<"/dashboard/conversations">) {
  const { shop } = await requireShop();
  const sp = await searchParams;
  const selectedId = typeof sp.id === "string" && ObjectId.isValid(sp.id) ? sp.id : null;
  const page = Math.max(1, Number(sp.page) || 1);

  const { conversations } = await collections();
  const [list, total, selected] = await Promise.all([
    conversations
      .find({ shopId: shop._id }, { projection: { firstUserMessage: 1, messageCount: 1, lastMessageAt: 1, source: 1, customer: 1 } })
      .sort({ lastMessageAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .toArray(),
    conversations.countDocuments({ shopId: shop._id }),
    // shopId in the filter: owners can only open their own conversations.
    selectedId ? conversations.findOne({ _id: new ObjectId(selectedId), shopId: shop._id }) : null,
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <PageHeader title="Conversations" description={`${total.toLocaleString("en-US")} conversations with your customers.`} />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="!p-2">
          {list.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-zinc-500">No conversations yet.</p>
          ) : (
            <ul className="space-y-0.5">
              {list.map((c) => {
                const id = c._id.toHexString();
                const active = id === selectedId;
                return (
                  <li key={id}>
                    <Link
                      href={`/dashboard/conversations?id=${id}${page > 1 ? `&page=${page}` : ""}`}
                      className={`block rounded-xl px-3 py-2.5 transition ${active ? "bg-violet-500/10" : "hover:bg-zinc-50 dark:hover:bg-white/5"}`}
                    >
                      <p className={`truncate text-sm ${active ? "font-semibold text-violet-700 dark:text-violet-300" : "font-medium"}`}>
                        {c.firstUserMessage || "(no text)"}
                      </p>
                      <p className="mt-0.5 flex justify-between text-xs text-zinc-400">
                        <span className="truncate">
                          {c.customer ? `👤 ${c.customer.name}` : <span className="capitalize">{c.source}</span>} · {c.messageCount ?? 0} msgs
                        </span>
                        <span>{c.lastMessageAt.toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}</span>
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {pages > 1 && (
            <div className="flex items-center justify-between border-t border-black/5 px-3 pt-2 text-xs dark:border-white/10">
              {page > 1 ? <Link href={`?page=${page - 1}`} className="font-medium text-violet-600">← Newer</Link> : <span />}
              <span className="text-zinc-400">{page} / {pages}</span>
              {page < pages ? <Link href={`?page=${page + 1}`} className="font-medium text-violet-600">Older →</Link> : <span />}
            </div>
          )}
        </Card>

        <Card className="min-h-96">
          {!selected ? (
            <p className="py-24 text-center text-sm text-zinc-500">Select a conversation to read the transcript.</p>
          ) : (
            <div style={{ "--sb-accent": shop.bot.accentColor } as CSSProperties} className="space-y-4">
              <p className="text-xs text-zinc-400">
                Started {selected.createdAt.toLocaleString("en-GB")} · {selected.source}
                {selected.customer ? ` · ${selected.customer.name} (${selected.customer.contact})` : " · guest"}
              </p>
              {(selected.messages ?? []).map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-[color:var(--sb-accent)] px-3.5 py-2 text-sm text-white">
                      {m.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}
                    </div>
                  </div>
                ) : (
                  <div key={m.id} className="max-w-[85%] space-y-2 rounded-2xl rounded-tl-md border border-black/5 bg-zinc-50 px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-white/5">
                    <MessageParts message={m} />
                  </div>
                ),
              )}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
