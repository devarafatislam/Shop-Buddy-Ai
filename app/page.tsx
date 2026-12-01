import Link from "next/link";
import { Suspense } from "react";
import { MarketingNav } from "@/components/marketing/nav";
import { HouseBotLauncher } from "@/components/marketing/house-bot";
import { Logo } from "@/components/ui/logo";
import { PLAN_LIMITS } from "@/lib/db/types";

const FEATURES = [
  {
    title: "Knows your catalogue",
    body: "Answers questions about products, prices and stock straight from your database. Never makes things up.",
    icon: "M4 7h16M4 12h16M4 17h10",
  },
  {
    title: "Order tracking, safely",
    body: "Customers verify with order number + email or phone before any order detail is shared.",
    icon: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z",
  },
  {
    title: "Refunds & handoff",
    body: "Collects refund requests with customer confirmation and hands tricky chats to your team as tickets.",
    icon: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  },
  {
    title: "Speaks your customers' language",
    body: "Replies in Bangla, Banglish, English and 40+ more languages — automatically.",
    icon: "M4 5h7M7.5 3v2M5 9c1.5 3 4 5 6 6M10 5c-1 4-3.5 8-6.5 10M13 21l4-10 4 10M14.5 18h5",
  },
  {
    title: "Bring your own database",
    body: "Start on demo data, then paste your MongoDB connection string. Map your field names — done.",
    icon: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  },
  {
    title: "One line to install",
    body: "Paste a script tag on any site — Shopify, WooCommerce, custom React. Domain-locked for safety.",
    icon: "m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14",
  },
];

const STEPS = [
  { n: "01", title: "Create your shop", body: "Sign up in 30 seconds. Your bot is live on demo data immediately." },
  { n: "02", title: "Connect & customise", body: "Plug in your database, set the bot's name, colour, tone and store policies." },
  { n: "03", title: "Paste one snippet", body: "Add the widget to your website. Customers start chatting right away." },
];

const PRICES: Record<keyof typeof PLAN_LIMITS, { price: string; perks: string[]; featured?: boolean }> = {
  starter: { price: "$0", perks: ["1 website", "Demo + MongoDB data", "Order tracking", "Email support"] },
  growth: { price: "$29", perks: ["3 websites", "Refund & handoff tickets", "Conversation history", "Remove branding"], featured: true },
  scale: { price: "$99", perks: ["Unlimited websites", "Priority model", "Custom integrations", "Dedicated support"] },
};

export default function Home() {
  return (
    <div className="dark flex min-h-dvh flex-col bg-[#07070c] text-zinc-100">
      <MarketingNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-violet-600/25 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-40 h-72 w-72 rounded-full bg-cyan-500/15 blur-[100px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:pt-28">
          <div>
            <Link href="/demo" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 backdrop-blur transition hover:border-white/20">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" />
              Live demo — chat with our own bot →
            </Link>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              The AI assistant that <span className="text-gradient">sells & supports</span> for your store.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-400">
              ShopBuddy answers product questions, tracks orders and handles refunds 24/7 — using your real
              store data. Install it on any website in five minutes.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/register" className="rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3 font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110">
                Start free — no card needed
              </Link>
              <Link href="/demo" className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/10">
                Try the live demo
              </Link>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-8">
              {[
                ["24/7", "always on"],
                ["< 2s", "avg. reply"],
                ["40+", "languages"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="text-2xl font-semibold">{v}</dt>
                  <dd className="text-sm text-zinc-500">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Mock chat */}
          <div className="float-slow relative mx-auto w-full max-w-sm">
            <div className="glow overflow-hidden rounded-3xl bg-zinc-950">
              <div className="flex items-center gap-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-white/20 font-bold">S</div>
                <div>
                  <p className="text-sm font-semibold">ShopBuddy</p>
                  <p className="text-xs text-white/70">Gadget Hub · online</p>
                </div>
              </div>
              <div className="space-y-3 p-4 text-sm">
                <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-violet-600 px-3.5 py-2">
                  Earbuds under $60 ache?
                </div>
                <div className="w-fit max-w-[85%] rounded-2xl rounded-tl-md bg-zinc-900 px-3.5 py-2 text-zinc-200">
                  Ache! Ei duita best-seller dekhun 👇
                </div>
                <div className="flex gap-2">
                  {[
                    ["Earbuds Pro", "$59", "In stock"],
                    ["Earbuds Lite", "$29", "In stock"],
                  ].map(([n, p, s]) => (
                    <div key={n} className="flex-1 rounded-xl border border-white/10 bg-zinc-900 p-2.5">
                      <div className="mb-2 h-12 rounded-lg bg-gradient-to-br from-violet-500/30 to-fuchsia-500/10" />
                      <p className="text-xs font-semibold">{n}</p>
                      <div className="mt-1 flex justify-between text-xs">
                        <span className="font-bold text-violet-300">{p}</span>
                        <span className="text-emerald-400">{s}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-violet-600 px-3.5 py-2">
                  Where is ORD-1042?
                </div>
                <div className="rounded-xl border border-white/10 bg-zinc-900 p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="font-mono font-semibold">ORD-1042</span>
                    <span className="rounded-full bg-sky-500/15 px-2 text-sky-300">shipped</span>
                  </div>
                  <div className="mt-2 flex gap-1">
                    <div className="h-1.5 flex-1 rounded-full bg-violet-500" />
                    <div className="h-1.5 flex-1 rounded-full bg-violet-500" />
                    <div className="h-1.5 flex-1 rounded-full bg-violet-500" />
                    <div className="h-1.5 flex-1 rounded-full bg-zinc-700" />
                  </div>
                  <p className="mt-2 text-zinc-400">Arriving Thursday 🚚</p>
                </div>
              </div>
            </div>
            <div className="absolute -left-10 top-1/3 hidden rounded-2xl border border-white/10 bg-zinc-900/90 px-4 py-3 text-xs shadow-xl backdrop-blur sm:block">
              <p className="text-zinc-400">Resolved without a human</p>
              <p className="text-xl font-semibold text-emerald-400">82%</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-24">
        <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">Features</p>
        <h2 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight">
          Everything a store assistant needs. Nothing it shouldn&apos;t do.
        </h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-violet-500/40 hover:bg-white/[0.05]">
              <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 text-violet-300 ring-1 ring-violet-500/30">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={f.icon} />
                </svg>
              </div>
              <h3 className="mt-5 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 border-y border-white/5 bg-white/[0.02]">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">How it works</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight">Live on your store in three steps.</h2>
            <ol className="mt-10 space-y-8">
              {STEPS.map((s) => (
                <li key={s.n} className="flex gap-5">
                  <span className="font-mono text-sm text-violet-400">{s.n}</span>
                  <div>
                    <h3 className="font-semibold">{s.title}</h3>
                    <p className="mt-1 text-sm text-zinc-400">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="self-center overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
              <span className="size-2.5 rounded-full bg-rose-500/70" />
              <span className="size-2.5 rounded-full bg-amber-500/70" />
              <span className="size-2.5 rounded-full bg-emerald-500/70" />
              <span className="ml-3 text-xs text-zinc-500">index.html</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-zinc-300">
              <code>
                <span className="text-zinc-500">{"<!-- ShopBuddy widget -->"}</span>
                {"\n"}
                <span className="text-fuchsia-400">{"<script"}</span>
                {"\n  "}
                <span className="text-cyan-300">src</span>=<span className="text-emerald-300">&quot;https://shopbuddy.app/widget.js&quot;</span>
                {"\n  "}
                <span className="text-cyan-300">data-key</span>=<span className="text-emerald-300">&quot;sb_live_••••••••&quot;</span>
                {"\n  "}
                <span className="text-cyan-300">defer</span>
                <span className="text-fuchsia-400">{"></script>"}</span>
              </code>
            </pre>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-24">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">Pricing</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight">Simple plans that grow with you.</h2>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {(Object.keys(PRICES) as (keyof typeof PRICES)[]).map((plan) => {
            const p = PRICES[plan];
            return (
              <div
                key={plan}
                className={`relative rounded-2xl border p-7 ${
                  p.featured
                    ? "border-violet-500/60 bg-gradient-to-b from-violet-500/15 to-transparent shadow-2xl shadow-violet-900/30"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                {p.featured && (
                  <span className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-0.5 text-xs font-semibold">
                    Most popular
                  </span>
                )}
                <h3 className="font-semibold">{PLAN_LIMITS[plan].label}</h3>
                <p className="mt-4">
                  <span className="text-4xl font-semibold">{p.price}</span>
                  <span className="text-zinc-500">/month</span>
                </p>
                <p className="mt-1 text-sm text-zinc-400">
                  {PLAN_LIMITS[plan].monthlyMessages.toLocaleString("en-US")} messages / month
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-zinc-300">
                  {p.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2">
                      <svg viewBox="0 0 24 24" className="size-4 text-violet-400" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m5 12 5 5L20 7" /></svg>
                      {perk}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`mt-8 block rounded-xl py-2.5 text-center text-sm font-semibold transition ${
                    p.featured ? "bg-white text-zinc-900 hover:bg-zinc-200" : "border border-white/10 hover:bg-white/5"
                  }`}
                >
                  Get started
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-5 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-600/30 via-fuchsia-600/20 to-cyan-500/20 p-12 text-center">
          <div className="bg-grid pointer-events-none absolute inset-0" />
          <h2 className="relative text-3xl font-semibold tracking-tight sm:text-4xl">Give every shopper a personal assistant.</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-zinc-300">Free to start. Live on demo data in a minute, on your real store in five.</p>
          <Link href="/register" className="relative mt-8 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-zinc-900 transition hover:bg-zinc-200">
            Create your bot
          </Link>
        </div>
      </section>

      <footer className="mt-auto border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-zinc-500 sm:flex-row">
          <Logo />
          <p>© ShopBuddy. AI assistants for e-commerce.</p>
        </div>
      </footer>

      <Suspense fallback={null}>
        <HouseBotLauncher />
      </Suspense>
    </div>
  );
}
