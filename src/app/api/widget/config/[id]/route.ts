import { NextResponse } from "next/server";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { logger } from "@/lib/logger";
import {
  checkRateLimit,
  getClientIp,
  getWidgetRateLimit,
} from "@/lib/rate-limit";
import { getPublicChatbotConfig } from "@/services/chat";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function withCors(response: NextResponse) {
  Object.entries(corsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function OPTIONS() {
  return withCors(new NextResponse(null, { status: 204 }));
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const rateKey = `config:${id}:${getClientIp(request)}`;
    const rate = await checkRateLimit(rateKey, getWidgetRateLimit() * 2);

    if (!rate.allowed) {
      return withCors(jsonError("Rate limit exceeded", 429));
    }

    const result = await getPublicChatbotConfig(id);

    if (result.kind === "not_found") {
      return withCors(jsonError("Chatbot not found", 404));
    }

    if (result.kind === "draft") {
      return withCors(
        jsonError(
          "Chatbot is not published yet. Publish it from the dashboard to activate the widget.",
          403
        )
      );
    }

    return withCors(jsonOk(result.config));
  } catch (err) {
    logger.error("Widget config fetch failed", err);
    return withCors(jsonError("Failed to load chatbot config", 500));
  }
}
