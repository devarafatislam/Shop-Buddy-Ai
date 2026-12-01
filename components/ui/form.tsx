"use client";

import { useFormStatus } from "react-dom";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

const inputBase =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15 dark:bg-zinc-900 dark:text-zinc-100";

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
      {children}
      {error ? (
        <span className="block text-xs text-rose-500">{error}</span>
      ) : hint ? (
        <span className="block text-xs text-zinc-500">{hint}</span>
      ) : null}
    </label>
  );
}

export function Input({ invalid, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={`${inputBase} ${invalid ? "border-rose-400" : "border-zinc-200 dark:border-zinc-800"} ${className}`}
    />
  );
}

export function Textarea({ invalid, className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      className={`${inputBase} ${invalid ? "border-rose-400" : "border-zinc-200 dark:border-zinc-800"} ${className}`}
    />
  );
}

export function SubmitButton({ children, pendingText, className = "" }: { children: ReactNode; pendingText?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:brightness-110 disabled:opacity-60 ${className}`}
    >
      {pending && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      {pending ? (pendingText ?? "Saving…") : children}
    </button>
  );
}

export function Alert({ tone = "error", children }: { tone?: "error" | "success"; children: ReactNode }) {
  return (
    <div
      role="status"
      className={`rounded-xl border px-3.5 py-2.5 text-sm ${
        tone === "error"
          ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300"
          : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      }`}
    >
      {children}
    </div>
  );
}
