import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { requireShop } from "@/lib/auth/dal";
import { logout } from "@/app/(auth)/actions";
import { PLAN_LIMITS } from "@/lib/db/types";

// Dashboard pages read the session on every request.
export const instant = false;

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-dvh flex-col bg-zinc-100/70 text-zinc-900 lg:flex-row dark:bg-zinc-950 dark:text-zinc-100">
      <aside className="flex flex-col gap-4 border-b border-black/5 p-4 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r dark:border-white/10">
        <Link href="/" className="px-2 py-1">
          <Logo light={false} />
        </Link>
        <SidebarNav />
        <div className="mt-auto hidden lg:block">
          <Suspense fallback={<div className="h-28 animate-pulse rounded-2xl bg-white/60 dark:bg-white/5" />}>
            <UserCard />
          </Suspense>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}

async function UserCard() {
  const { user, shop } = await requireShop();
  return (
    <div className="space-y-3 rounded-2xl border border-black/5 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-white/5">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-semibold text-white">
          {user.name.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-zinc-500">{user.email}</p>
        </div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="truncate font-medium text-zinc-600 dark:text-zinc-300">{shop.name}</span>
        <span className="rounded-full bg-violet-500/10 px-2 py-0.5 font-semibold text-violet-600 dark:text-violet-300">
          {PLAN_LIMITS[shop.plan].label}
        </span>
      </div>
      <form action={logout}>
        <button className="w-full rounded-lg border border-zinc-200 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5">
          Sign out
        </button>
      </form>
    </div>
  );
}
