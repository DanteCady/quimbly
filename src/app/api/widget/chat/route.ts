import { NextResponse } from "next/server";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/api-utils";
import { logger } from "@/lib/logger";
import { captureApiError } from "@/lib/telemetry/sentry";
import {
  checkRateLimit,
  getClientIp,
  getWidgetRateLimit,
} from "@/lib/rate-limit";
import { chatRequestSchema } from "@/lib/validations";
import { processChat } from "@/services/chat";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function withCors(response: NextResponse) {
  Object.entries(corsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

export async function OPTIONS() {
  return withCors(new NextResponse(null, { status: 204 }));
}

export async function POST(request: Request) {
  try {
    const { data, error } = await parseJsonBody(request, chatRequestSchema);
    if (error) return withCors(error);

    const rateKey = `${data.chatbotId}:${getClientIp(request)}`;
    const limit = getWidgetRateLimit();
    const rate = await checkRateLimit(rateKey, limit);

    if (!rate.allowed) {
      return withCors(jsonError("Rate limit exceeded", 429));
    }

    const origin = request.headers.get("origin");

    const result = await processChat({
      chatbotId: data.chatbotId,
      message: data.message,
      visitorId: data.visitorId,
      conversationId: data.conversationId ?? undefined,
      mode: data.mode === "demo" ? "demo" : "widget",
      origin,
      metadata: data.metadata,
    });

    return withCors(
      jsonOk({ ...result, rateLimitRemaining: rate.remaining })
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Chat failed";
    logger.error("Widget chat failed", err);
    captureApiError(err, { route: "widget_chat", feature: "chat" });

    if (message === "Chatbot not found") {
      return withCors(jsonError(message, 404));
    }
    if (message === "Chatbot is not live") {
      return withCors(jsonError(message, 403));
    }
    if (message === "Origin not allowed") {
      return withCors(jsonError(message, 403));
    }
    if (message === "Monthly message limit reached") {
      return withCors(
        jsonError(message, 429, { code: "message_limit_exceeded" })
      );
    }
    if (message === "Subscription inactive — upgrade to restore your chatbot") {
      return withCors(jsonError(message, 402, { code: "subscription_inactive" }));
    }

    return withCors(jsonError(message, 500));
  }
}
