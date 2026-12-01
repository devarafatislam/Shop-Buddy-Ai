import { connection } from "next/server";
import { getHouseShop, publicShopConfig } from "@/lib/shops";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { ChatPanel } from "@/components/chat/chat-panel";

/** Our own bot: loads its config from the platform DB, then renders client-side. */
export async function HouseBotLauncher() {
  await connection();
  const shop = await getHouseShop().catch((err) => {
    console.error("[house-bot] unavailable", err);
    return null;
  });
  return shop ? <ChatLauncher config={publicShopConfig(shop)} /> : null;
}

export async function HouseBotPanel() {
  await connection();
  const shop = await getHouseShop();
  return <ChatPanel config={publicShopConfig(shop)} source="house" persist />;
}
