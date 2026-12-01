"use client";

import { useState } from "react";

export function CopyBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="group relative overflow-hidden rounded-xl bg-zinc-950 ring-1 ring-white/10">
      <pre className="overflow-x-auto p-4 pr-24 font-mono text-[13px] leading-relaxed text-zinc-200">
        <code>{code}</code>
      </pre>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="absolute right-3 top-3 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
      >
        {copied ? "Copied ✓" : "Copy"}
      </button>
    </div>
  );
}
