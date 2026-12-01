"use client";

import { useEffect } from "react";
import type { PublicShopConfig } from "@/lib/shops";
import { ChatPanel } from "@/components/chat/chat-panel";

export function EmbedChat({ config }: { config: PublicShopConfig }) {
  const inFrame = typeof window !== "undefined" && window.parent !== window;

  // Tell the loader script our colour so the bubble matches the bot.
  useEffect(() => {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "shopbuddy:ready", accentColor: config.bot.accentColor, name: config.bot.name }, "*");
    }
  }, [config.bot.accentColor, config.bot.name]);

  return (
    <ChatPanel
      config={config}
      source="widget"
      persist
      onClose={inFrame ? () => window.parent.postMessage({ type: "shopbuddy:close" }, "*") : undefined}
    />
  );
}
