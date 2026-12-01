import type { Metadata } from "next";
import { requireShop } from "@/lib/auth/dal";
import { PageHeader } from "@/components/dashboard/page-header";
import { BotForm } from "./bot-form";

// Reads the signed-in session on every request.
export const instant = false;

export const metadata: Metadata = { title: "Bot settings" };

export default async function BotPage() {
  const { shop } = await requireShop();
  return (
    <>
      <PageHeader title="Bot settings" description="Personality, look and the store knowledge your assistant uses." />
      <BotForm bot={shop.bot} shopName={shop.name} />
    </>
  );
}
