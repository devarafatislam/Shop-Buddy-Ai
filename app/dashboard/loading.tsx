export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-zinc-200 dark:bg-white/10" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-white/5" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-white/5" />
    </div>
  );
}
