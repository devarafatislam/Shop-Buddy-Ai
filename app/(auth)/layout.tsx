import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh bg-white dark:bg-zinc-950">
      <div className="flex flex-1 flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="w-fit">
          <Logo light={false} />
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</div>
      </div>

      <aside className="relative hidden flex-1 overflow-hidden bg-[#07070c] lg:flex">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -left-20 top-10 h-96 w-96 rounded-full bg-violet-600/30 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-cyan-500/20 blur-[120px]" />
        <div className="relative m-auto max-w-md px-10 text-white">
          <p className="text-3xl font-semibold leading-tight tracking-tight">
            “Our support inbox dropped by 70% the week we installed ShopBuddy.”
          </p>
          <p className="mt-6 text-sm text-zinc-400">— A very happy store owner</p>
          <div className="mt-12 grid grid-cols-3 gap-4 text-center">
            {[
              ["5 min", "setup"],
              ["24/7", "support"],
              ["Any DB", "MongoDB ready"],
            ].map(([a, b]) => (
              <div key={b} className="rounded-2xl border border-white/10 bg-white/5 px-3 py-4 backdrop-blur">
                <p className="font-semibold">{a}</p>
                <p className="text-xs text-zinc-400">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
