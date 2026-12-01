import {
  streamText,
  convertToModelMessages,
  toUIMessageStream,
  createUIMessageStreamResponse,
  isStepCount,
  type UIMessage,
} from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { ObjectId } from "mongodb";
import { env } from "@/lib/env";
import { collections } from "@/lib/db/collections";
import { getHouseShop, getShopByPublicKey, HOUSE_KEY } from "@/lib/shops";
import { buildInstructions, buildTools } from "@/lib/bot/agent";
import { consumeMessageQuota, rateLimit } from "@/lib/rate-limit";
import { getCurrentCustomer } from "@/lib/auth/customer";

export const maxDuration = 60;

const bodySchema = z.object({
  shopKey: z.string().min(5).max(80),
  // Set by the client per chat session; groups messages into one conversation.
  id: z.string().min(6).max(80),
  source: z.enum(["widget", "playground", "house", "portal"]).default("widget"),
  messages: z.array(z.custom<UIMessage>((m) => typeof m === "object" && m !== null)).min(1).max(100),
});

function json(status: number, error: string) {
  return Response.json({ error }, { status });
}

function clientIp(req: Request) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(req: Request) {
  // Browsers always send Origin on POST. The widget runs inside our own iframe,
  // so any other origin means someone is calling the API from their own page.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return json(403, "Forbidden origin");
  }

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return json(400, "Invalid request");
  }

  const ipLimit = await rateLimit(`chat:ip:${clientIp(req)}`, 20, 60);
  if (!ipLimit.ok) return json(429, "Too many messages. Please wait a minute.");

  const shop =
    body.shopKey === HOUSE_KEY ? await getHouseShop() : await getShopByPublicKey(body.shopKey);
  if (!shop) return json(404, "Unknown shop");

  const quota = await consumeMessageQuota(shop._id, shop.plan);
  if (!quota.ok) {
    return json(402, "This store's assistant has reached its monthly limit.");
  }

  // Customers signed in on the shop's portal are recognised by their per-shop cookie.
  const customer = await getCurrentCustomer(shop).catch(() => null);

  const { conversations } = await collections();
  const now = new Date();
  const firstUserText =
    body.messages
      .find((m) => m.role === "user")
      ?.parts.find((p) => p.type === "text")
      ?.text?.slice(0, 200) ?? "";
  const conversation = await conversations.findOneAndUpdate(
    { shopId: shop._id, visitorId: body.id },
    {
      $setOnInsert: {
        _id: new ObjectId(),
        shopId: shop._id,
        visitorId: body.id,
        source: body.source,
        firstUserMessage: firstUserText,
        createdAt: now,
      },
      $set: {
        lastMessageAt: now,
        ...(customer
          ? {
              customer: {
                id: new ObjectId(customer.id),
                name: customer.name,
                contact: customer.email ?? customer.phone ?? "",
              },
            }
          : {}),
      },
    },
    { upsert: true, returnDocument: "after", projection: { _id: 1 } },
  );
  const conversationId = conversation!._id;

  // Only the recent history is sent to the model to bound token usage.
  const recent = body.messages.slice(-30);

  const result = streamText({
    model: google(env().AI_MODEL),
    instructions: buildInstructions(shop, customer),
    messages: await convertToModelMessages(recent),
    stopWhen: isStepCount(5),
    tools: buildTools(shop, { conversationId, customer }),
    toolApproval: {
      requestRefund: "user-approval",
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: body.messages,
      onError: (error) => {
        console.error("[chat] stream error", error);
        return "Sorry, something went wrong on our side. Please try again.";
      },
      onEnd: async ({ messages }) => {
        try {
          await conversations.updateOne(
            { _id: conversationId },
            {
              $set: {
                messages: messages.slice(-100),
                messageCount: messages.length,
                lastMessageAt: new Date(),
              },
            },
          );
        } catch (err) {
          console.error("[chat] failed to save conversation", err);
        }
      },
    }),
  });
}
