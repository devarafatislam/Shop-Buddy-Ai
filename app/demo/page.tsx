import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MarketingNav } from "@/components/marketing/nav";
import { HouseBotPanel } from "@/components/marketing/house-bot";

export const metadata: Metadata = { title: "Live demo" };

const TRY = [
  "Show me earbuds under $60",
  "Track order ORD-1042, my email is rahim@example.com",
  "আপনাদের রিটার্ন পলিসি কী?",
  "I want a refund for ORD-1050 (nusrat@example.com), wrong size",
  "Laptop ache? Budget 1500 dollar",
];

export default function DemoPage() {
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#07070c] text-zinc-100">
      <MarketingNav />
      <main className="relative mx-auto grid w-full max-w-6xl flex-1 gap-10 px-5 py-10 lg:grid-cols-[1fr_440px]">
        <div className="pointer-events-none absolute left-0 top-0 h-80 w-80 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="relative self-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">Live demo</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">Chat with Gadget Hub&apos;s assistant</h1>
          <p className="mt-4 max-w-lg text-zinc-400">
            This is the exact bot your customers get. It reads a demo catalogue and demo orders from MongoDB.
            Try one of these:
          </p>
          <ul className="mt-6 space-y-2">
            {TRY.map((t) => (
              <li key={t} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 font-mono text-sm text-zinc-300">
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-zinc-500">
            Demo customers: rahim@example.com (ORD-1042, ORD-1043), nusrat@example.com (ORD-1050),
            john@example.com (ORD-2001).
          </p>
          <Link
            href="/s/gadget-hub"
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10"
          >
            Try the signed-in customer portal →
          </Link>
        </div>
        <div className="relative h-[680px] max-h-[calc(100dvh-6rem)] overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-violet-950/50">
          <Suspense fallback={<div className="h-full animate-pulse bg-zinc-900" />}>
            <HouseBotPanel />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
