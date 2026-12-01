"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithApprovalResponses,
  type UIMessage,
} from "ai";
import type { PublicShopConfig } from "@/lib/shops";
import { MessageParts } from "@/components/chat/message-parts";

type Source = "widget" | "playground" | "house" | "portal";

type Props = {
  config: PublicShopConfig;
  source: Source;
  /** Keep the conversation in localStorage across reloads. */
  persist?: boolean;
  onClose?: () => void;
  className?: string;
  /** Separates saved history, e.g. per signed-in customer. */
  storageScope?: string;
};

type Stored = { id: string; messages: UIMessage[] };

function newId() {
  // randomUUID only exists in secure contexts (https / localhost).
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "")
      : Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  return `c_${rand}`;
}

function storageKey(config: PublicShopConfig, source: Source, scope?: string) {
  return `shopbuddy:${config.key}:${source}${scope ? `:${scope}` : ""}`;
}

const noopSubscribe = () => () => {};

/** Renders only in the browser, where the saved conversation can be read. */
export function ChatPanel(props: Props) {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const style = { "--sb-accent": props.config.bot.accentColor } as CSSProperties;
  if (!isClient) {
    return <div style={style} className={`flex h-full flex-col bg-white dark:bg-zinc-950 ${props.className ?? ""}`} />;
  }
  return <ChatLoader {...props} style={style} />;
}

function loadStored(props: Props): Stored {
  if (props.persist) {
    try {
      const raw = localStorage.getItem(storageKey(props.config, props.source, props.storageScope));
      if (raw) return JSON.parse(raw) as Stored;
    } catch {
      /* corrupted storage: start fresh */
    }
  }
  return { id: newId(), messages: [] };
}

function ChatLoader(props: Props & { style: CSSProperties }) {
  const [initial, setInitial] = useState<Stored>(() => loadStored(props));
  return (
    <ChatSession
      key={initial.id}
      {...props}
      initial={initial}
      onReset={() => {
        if (props.persist) localStorage.removeItem(storageKey(props.config, props.source, props.storageScope));
        setInitial({ id: newId(), messages: [] });
      }}
    />
  );
}

function ChatSession({
  config,
  source,
  persist,
  onClose,
  className,
  initial,
  style,
  onReset,
  storageScope,
}: Props & { initial: Stored; style: CSSProperties; onReset: () => void }) {
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { shopKey: config.key, source },
      }),
    [config.key, source],
  );

  const { messages, sendMessage, status, error, addToolApprovalResponse, stop, regenerate } = useChat({
    id: initial.id,
    messages: initial.messages,
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
  });

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    if (persist && status === "ready" && messages.length) {
      try {
        localStorage.setItem(
          storageKey(config, source, storageScope),
          JSON.stringify({ id: initial.id, messages: messages.slice(-60) }),
        );
      } catch {
        /* storage full or blocked */
      }
    }
  }, [persist, status, messages, config, source, initial.id, storageScope]);

  function send(text: string) {
    const value = text.trim();
    if (!value || busy) return;
    sendMessage({ text: value });
    setInput("");
    inputRef.current?.focus();
  }

  const bot = config.bot;

  return (
    <div style={style} className={`flex h-full min-h-0 flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 ${className ?? ""}`}>
      {/* Header */}
      <header className="relative flex items-center gap-3 overflow-hidden px-4 py-3.5 text-white" style={{ background: `linear-gradient(135deg, ${bot.accentColor}, color-mix(in oklab, ${bot.accentColor} 55%, #0f172a))` }}>
        <div className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex size-10 items-center justify-center rounded-2xl bg-white/20 text-lg font-bold backdrop-blur">
          {bot.name.slice(0, 1).toUpperCase()}
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-400" />
        </div>
        <div className="relative min-w-0 flex-1">
          <p className="truncate font-semibold leading-tight">{bot.name}</p>
          <p className="truncate text-xs text-white/75">{config.shopName} · usually replies instantly</p>
        </div>
        <button
          onClick={onReset}
          title="New conversation"
          aria-label="New conversation"
          className="relative rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
        </button>
        {onClose && (
          <button onClick={onClose} aria-label="Close chat" className="relative rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        )}
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="sb-scroll flex-1 space-y-4 overflow-y-auto bg-zinc-50/70 px-4 py-5 dark:bg-zinc-900/40">
        <BotBubble name={bot.name}>
          <p className="leading-relaxed">{bot.greeting}</p>
        </BotBubble>

        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="sb-fade-in flex justify-end">
              <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-[color:var(--sb-accent)] px-3.5 py-2 text-sm text-white shadow-sm">
                {m.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}
              </div>
            </div>
          ) : (
            <BotBubble key={m.id} name={bot.name}>
              <MessageParts message={m} onApprovalResponse={(id, approved) => addToolApprovalResponse({ id, approved })} />
            </BotBubble>
          ),
        )}

        {status === "submitted" && (
          <BotBubble name={bot.name}>
            <div className="flex gap-1 py-1">
              <span className="sb-dot" />
              <span className="sb-dot [animation-delay:150ms]" />
              <span className="sb-dot [animation-delay:300ms]" />
            </div>
          </BotBubble>
        )}

        {error && (
          <div className="sb-fade-in mx-auto max-w-[90%] rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-center text-xs text-rose-600 dark:text-rose-300">
            {friendlyError(error)}{" "}
            <button onClick={() => regenerate()} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {messages.length === 0 && bot.suggestions.length > 0 && (
          <div className="flex flex-wrap gap-2 pl-10">
            {bot.suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-full border border-[color:var(--sb-accent)]/30 bg-white px-3 py-1.5 text-xs font-medium text-[color:var(--sb-accent)] shadow-sm transition hover:bg-[color:var(--sb-accent)] hover:text-white dark:bg-zinc-900"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="border-t border-black/5 bg-white p-3 dark:border-white/10 dark:bg-zinc-950"
      >
        <div className="flex items-end gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-1.5 pl-3.5 transition focus-within:border-[color:var(--sb-accent)] focus-within:ring-4 focus-within:ring-[color:var(--sb-accent)]/10 dark:border-zinc-800 dark:bg-zinc-900">
          <textarea
            ref={inputRef}
            value={input}
            rows={1}
            maxLength={2000}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder="Ask about products or your order…"
            className="max-h-28 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-zinc-400"
          />
          {busy ? (
            <button type="button" onClick={() => stop()} aria-label="Stop" className="flex size-9 items-center justify-center rounded-xl bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900">
              <span className="size-3 rounded-sm bg-current" />
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()} aria-label="Send" className="flex size-9 items-center justify-center rounded-xl bg-[color:var(--sb-accent)] text-white shadow-sm transition hover:opacity-90 disabled:opacity-40">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          )}
        </div>
        <p className="mt-2 text-center text-[10px] text-zinc-400">
          Powered by <span className="font-semibold">ShopBuddy AI</span>
        </p>
      </form>
    </div>
  );
}

function BotBubble({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="sb-fade-in flex items-start gap-2">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[color:var(--sb-accent)]/15 text-xs font-bold text-[color:var(--sb-accent)]">
        {name.slice(0, 1).toUpperCase()}
      </div>
      <div className="max-w-[85%] space-y-2 rounded-2xl rounded-tl-md border border-black/5 bg-white px-3.5 py-2.5 text-sm shadow-sm dark:border-white/10 dark:bg-zinc-900">
        {children}
      </div>
    </div>
  );
}

function friendlyError(error: Error) {
  const msg = error.message ?? "";
  if (msg.includes("429") || /too many/i.test(msg)) return "You're sending messages too fast.";
  if (/monthly limit/i.test(msg)) return "This assistant is unavailable right now.";
  return "Couldn't reach the assistant.";
}
