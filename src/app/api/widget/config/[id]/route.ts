import { NextResponse } from "next/server";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { logger } from "@/lib/logger";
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

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const config = await getPublicChatbotConfig(id);

    if (!config) {
      return withCors(jsonError("Chatbot not found or not live", 404));
    }

    return withCors(jsonOk(config));
  } catch (err) {
    logger.error("Widget config fetch failed", err);
    return withCors(jsonError("Failed to load chatbot config", 500));
  }
}
