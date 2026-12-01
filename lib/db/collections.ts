import { getDb } from "@/lib/db/mongo";
import type {
  ConversationDoc,
  CustomerDoc,
  DemoOrderDoc,
  DemoProductDoc,
  ShopDoc,
  TicketDoc,
  UsageDoc,
  UserDoc,
} from "@/lib/db/types";

export async function collections() {
  const db = await getDb();
  return {
    users: db.collection<UserDoc>("users"),
    shops: db.collection<ShopDoc>("shops"),
    customers: db.collection<CustomerDoc>("customers"),
    demoProducts: db.collection<DemoProductDoc>("demo_products"),
    demoOrders: db.collection<DemoOrderDoc>("demo_orders"),
    conversations: db.collection<ConversationDoc>("conversations"),
    tickets: db.collection<TicketDoc>("tickets"),
    usage: db.collection<UsageDoc>("usage"),
    rateLimits: db.collection<{ _id: string; count: number; expiresAt: Date }>("rate_limits"),
  };
}
