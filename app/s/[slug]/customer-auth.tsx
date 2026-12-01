"use client";

import { useActionState, useState, type CSSProperties } from "react";
import { customerAuth, type CustomerAuthState } from "./actions";

type Props = {
  slug: string;
  shopName: string;
  botName: string;
  accentColor: string;
  demo?: { email: string; password: string } | null;
};

const input =
  "w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-[color:var(--sb-accent)] focus:ring-4 focus:ring-[color:var(--sb-accent)]/15";

export function CustomerAuth({ slug, shopName, botName, accentColor, demo }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [state, action, pending] = useActionState<CustomerAuthState, FormData>(customerAuth, {});
  const fe = state.fieldErrors ?? {};
  const showOrderNumber = mode === "register" && state.needsOrderNumber;

  return (
    <div style={{ "--sb-accent": accentColor } as CSSProperties} className="w-full max-w-md">
      <div className="mb-6 text-center">
        <div
          className="mx-auto flex size-14 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-lg"
          style={{ background: `linear-gradient(135deg, ${accentColor}, color-mix(in oklab, ${accentColor} 55%, #0f172a))` }}
        >
          {shopName.slice(0, 1).toUpperCase()}
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-900">{shopName}</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Sign in to chat with {botName} about your orders, returns and products.
        </p>
      </div>

      <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-xl shadow-black/5">
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-zinc-100 p-1 text-sm font-medium">
          {(["login", "register"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg py-2 transition ${mode === m ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"}`}
            >
              {m === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form action={action} className="space-y-4" noValidate>
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="mode" value={mode} />

          {state.error && (
            <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-600">
              {state.error}
            </p>
          )}

          {mode === "register" && (
            <Labeled label="Your name" error={fe.name}>
              <input name="name" autoComplete="name" defaultValue={state.values?.name} placeholder="Rahim Uddin" className={input} />
            </Labeled>
          )}

          <Labeled label="Email or phone number" error={fe.identifier}>
            <input
              name="identifier"
              autoComplete="username"
              inputMode="email"
              defaultValue={state.values?.identifier}
              placeholder="you@email.com or 01711-000000"
              className={input}
            />
          </Labeled>

          <Labeled label="Password" error={fe.password} hint={mode === "register" ? "At least 8 characters" : undefined}>
            <input
              name="password"
              type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              placeholder="••••••••"
              className={input}
            />
          </Labeled>

          {showOrderNumber && (
            <Labeled label="One of your order numbers" error={fe.orderNumber}>
              <input name="orderNumber" defaultValue={state.values?.orderNumber} placeholder="e.g. ORD-1042" className={`${input} font-mono`} />
            </Labeled>
          )}

          <button
            type="submit"
            disabled={pending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[color:var(--sb-accent)] py-2.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:opacity-60"
          >
            {pending && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>

        {demo && mode === "login" && (
          <div className="mt-5 rounded-xl border border-dashed border-[color:var(--sb-accent)]/40 bg-[color:var(--sb-accent)]/5 px-4 py-3 text-xs text-zinc-600">
            <p className="font-semibold text-zinc-800">Demo customer</p>
            <p className="mt-1">
              Email <code className="font-mono">{demo.email}</code> · Password <code className="font-mono">{demo.password}</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Labeled({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-zinc-700">{label}</span>
      {children}
      {error ? <span className="block text-xs text-rose-500">{error}</span> : hint ? <span className="block text-xs text-zinc-400">{hint}</span> : null}
    </label>
  );
}
