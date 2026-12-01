"use client";

import { useActionState, useState } from "react";
import type { BotSettings } from "@/lib/db/types";
import { updateBot, type ActionState } from "../actions";
import { Alert, Field, Input, SubmitButton, Textarea } from "@/components/ui/form";
import { Card, CardTitle } from "@/components/dashboard/page-header";

const COLORS = ["#7c3aed", "#db2777", "#2563eb", "#0891b2", "#059669", "#ea580c", "#dc2626", "#18181b"];

export function BotForm({ bot, shopName }: { bot: BotSettings; shopName: string }) {
  const [state, action] = useActionState<ActionState, FormData>(updateBot, {});
  const [name, setName] = useState(bot.name);
  const [greeting, setGreeting] = useState(bot.greeting);
  const [color, setColor] = useState(bot.accentColor);
  const [suggestions, setSuggestions] = useState(bot.suggestions.join("\n"));
  const fe = state.fieldErrors ?? {};

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <form action={action} className="space-y-6">
        <Card>
          <CardTitle description="How the assistant introduces itself.">Identity</CardTitle>
          <div className="space-y-4">
            <Field label="Bot name" error={fe.name}>
              <Input name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} invalid={!!fe.name} />
            </Field>
            <Field label="Greeting message" error={fe.greeting}>
              <Textarea name="greeting" rows={2} value={greeting} onChange={(e) => setGreeting(e.target.value)} maxLength={300} invalid={!!fe.greeting} />
            </Field>
            <Field label="Tone of voice" error={fe.tone}>
              <div className="grid grid-cols-3 gap-2">
                {(["friendly", "professional", "playful"] as const).map((t) => (
                  <label key={t} className="cursor-pointer">
                    <input type="radio" name="tone" value={t} defaultChecked={bot.tone === t} className="peer sr-only" />
                    <span className="block rounded-xl border border-zinc-200 px-3 py-2 text-center text-sm capitalize transition peer-checked:border-violet-500 peer-checked:bg-violet-500/10 peer-checked:font-semibold peer-checked:text-violet-700 dark:border-zinc-800 dark:peer-checked:text-violet-300">
                      {t}
                    </span>
                  </label>
                ))}
              </div>
            </Field>
          </div>
        </Card>

        <Card>
          <CardTitle description="Matches the widget to your brand.">Appearance</CardTitle>
          <Field label="Accent colour" error={fe.accentColor}>
            <div className="flex flex-wrap items-center gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Use ${c}`}
                  className={`size-8 rounded-full ring-offset-2 transition dark:ring-offset-zinc-950 ${color === c ? "ring-2 ring-zinc-900 dark:ring-white" : ""}`}
                  style={{ background: c }}
                />
              ))}
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="size-8 cursor-pointer rounded-full border-0 bg-transparent" aria-label="Custom colour" />
              <input name="accentColor" value={color} onChange={(e) => setColor(e.target.value)} className="w-24 rounded-lg border border-zinc-200 bg-transparent px-2 py-1 font-mono text-xs dark:border-zinc-800" />
            </div>
          </Field>
        </Card>

        <Card>
          <CardTitle description="The bot treats this as the truth for anything not in your database.">Store knowledge</CardTitle>
          <div className="space-y-4">
            <Field label="Policies & information" error={fe.instructions} hint="Shipping times, return policy, warranty, payment methods, opening hours, contact details…">
              <Textarea
                name="instructions"
                rows={8}
                defaultValue={bot.instructions}
                maxLength={4000}
                placeholder={"Delivery inside Dhaka: 1-2 days (৳60). Outside Dhaka: 3-5 days (৳120).\nReturns within 7 days if unused.\nPayment: bKash, Nagad, card, cash on delivery."}
                invalid={!!fe.instructions}
              />
            </Field>
            <Field label="Quick-reply suggestions" error={fe.suggestions} hint="One per line, up to 4. Shown before the first message.">
              <Textarea name="suggestions" rows={4} value={suggestions} onChange={(e) => setSuggestions(e.target.value)} invalid={!!fe.suggestions} />
            </Field>
          </div>
        </Card>

        <div className="flex items-center gap-4">
          <SubmitButton>Save changes</SubmitButton>
          {state.ok && <Alert tone="success">{state.message}</Alert>}
          {state.error && <Alert>{state.error}</Alert>}
        </div>
      </form>

      {/* Live preview */}
      <div className="lg:sticky lg:top-10 lg:self-start">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">Live preview</p>
        <div className="overflow-hidden rounded-3xl border border-black/5 bg-white shadow-xl dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-center gap-3 px-4 py-3.5 text-white" style={{ background: `linear-gradient(135deg, ${color}, color-mix(in oklab, ${color} 55%, #0f172a))` }}>
            <div className="flex size-9 items-center justify-center rounded-xl bg-white/20 font-bold">{name.slice(0, 1).toUpperCase() || "?"}</div>
            <div>
              <p className="text-sm font-semibold">{name || "Bot"}</p>
              <p className="text-xs text-white/75">{shopName}</p>
            </div>
          </div>
          <div className="space-y-3 bg-zinc-50 p-4 text-sm dark:bg-zinc-900/40">
            <div className="w-fit max-w-[90%] rounded-2xl rounded-tl-md border border-black/5 bg-white px-3.5 py-2.5 shadow-sm dark:border-white/10 dark:bg-zinc-900">
              {greeting}
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestions.split("\n").filter((s) => s.trim()).slice(0, 4).map((s) => (
                <span key={s} className="rounded-full border bg-white px-3 py-1 text-xs font-medium dark:bg-zinc-900" style={{ color, borderColor: `${color}55` }}>
                  {s}
                </span>
              ))}
            </div>
            <div className="ml-auto w-fit rounded-2xl rounded-br-md px-3.5 py-2 text-white" style={{ background: color }}>
              Do you have this in blue?
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <span className="flex size-14 items-center justify-center rounded-full text-white shadow-xl" style={{ background: color }}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></svg>
          </span>
        </div>
      </div>
    </div>
  );
}
