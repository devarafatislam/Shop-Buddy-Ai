import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#07070c]/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
        </Link>
        <div className="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
          <Link href="/#features" className="transition hover:text-white">Features</Link>
          <Link href="/#how" className="transition hover:text-white">How it works</Link>
          <Link href="/#pricing" className="transition hover:text-white">Pricing</Link>
          <Link href="/demo" className="transition hover:text-white">Live demo</Link>
          <Link href="/s/gadget-hub" className="transition hover:text-white">Customer login</Link>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm text-zinc-300 transition hover:text-white">
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200"
          >
            Start free
          </Link>
        </div>
      </nav>
    </header>
  );
}
