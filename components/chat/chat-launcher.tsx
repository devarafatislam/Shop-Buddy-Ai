"use client";

import { useState } from "react";
import type { PublicShopConfig } from "@/lib/shops";
import { ChatPanel } from "@/components/chat/chat-panel";

/** Floating bubble + panel, used for our own bot on the marketing site. */
export function ChatLauncher({ config }: { config: PublicShopConfig }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="sb-fade-in h-[min(640px,calc(100dvh-7rem))] w-[min(400px,calc(100vw-2.5rem))] overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/40">
          <ChatPanel config={config} source="house" persist onClose={() => setOpen(false)} />
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close chat" : "Chat with ShopBuddy"}
        className="group relative flex size-14 items-center justify-center rounded-full text-white shadow-xl shadow-violet-900/40 transition hover:scale-105"
        style={{ background: `linear-gradient(135deg, ${config.bot.accentColor}, #db2777)` }}
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-violet-500/30" />}
        {open ? (
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /><path d="M8 12h.01M12 12h.01M16 12h.01" strokeLinecap="round" /></svg>
        )}
      </button>
    </div>
  );
}
