import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getHouseShop, getShopByPublicKey, HOUSE_KEY, publicShopConfig } from "@/lib/shops";
import { EmbedChat } from "./embed-chat";

export const metadata: Metadata = { title: "Chat", robots: { index: false } };

/** Loaded inside the iframe that /widget.js injects on a shop's website. */
export default function EmbedPage({ params }: PageProps<"/embed/[key]">) {
  return (
    <div className="h-dvh">
      <Suspense fallback={<div className="h-full animate-pulse bg-zinc-100" />}>
        <EmbedContent params={params} />
      </Suspense>
    </div>
  );
}

async function EmbedContent({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  await connection();
  const shop = key === HOUSE_KEY ? await getHouseShop() : await getShopByPublicKey(key);
  if (!shop) notFound();
  return <EmbedChat config={publicShopConfig(shop)} />;
}
