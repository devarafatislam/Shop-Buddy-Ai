import type { Metadata } from "next";
import { requireShop } from "@/lib/auth/dal";
import { publicShopConfig } from "@/lib/shops";
import { ChatPanel } from "@/components/chat/chat-panel";
import { PageHeader } from "@/components/dashboard/page-header";

// Reads the signed-in session on every request.
export const instant = false;

export const metadata: Metadata = { title: "Playground" };

export default async function PlaygroundPage() {
  const { shop } = await requireShop();
  return (
    <>
      <PageHeader
        title="Playground"
        description={
          shop.dataSource.type === "demo"
            ? "Chat with your bot exactly as customers will. It's using demo data — try “track ORD-1042, rahim@example.com”."
            : `Chat with your bot exactly as customers will. It's reading live data from ${shop.dataSource.uriHint}.`
        }
      />
      <div className="mx-auto h-[min(720px,calc(100dvh-12rem))] max-w-xl overflow-hidden rounded-3xl border border-black/5 shadow-xl dark:border-white/10">
        <ChatPanel key={shop.updatedAt.toISOString()} config={publicShopConfig(shop)} source="playground" />
      </div>
    </>
  );
}
