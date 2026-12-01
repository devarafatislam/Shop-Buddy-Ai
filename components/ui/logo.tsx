export function Logo({ className = "", light = true }: { className?: string; light?: boolean }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <span className="relative flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-violet-500/30">
        <svg viewBox="0 0 24 24" className="size-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 8h12l-1.2 9.6a2 2 0 0 1-2 1.7H9.2a2 2 0 0 1-2-1.7L6 8Z" />
          <path d="M9 8V7a3 3 0 0 1 6 0v1" />
          <path d="M10 13h.01M14 13h.01" />
        </svg>
      </span>
      <span className={`text-[17px] font-semibold tracking-tight ${light ? "text-white" : "text-zinc-900 dark:text-white"}`}>
        ShopBuddy
      </span>
    </span>
  );
}
