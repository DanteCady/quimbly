import { NextResponse } from "next/server";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/api-utils";
import { logger } from "@/lib/logger";
import { closeConversationSchema } from "@/lib/validations";
import { closeConversationSession } from "@/services/conversations";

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

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function OPTIONS() {
  return withCors(new NextResponse(null, { status: 204 }));
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { data, error } = await parseJsonBody(request, closeConversationSchema);
    if (error) return withCors(error);

    await closeConversationSession(
      id,
      data!.chatbotId,
      data!.visitorId,
      data!.resolved,
      data!.rating ?? null
    );

    return withCors(jsonOk({ closed: true }));
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to close conversation";
    logger.error("Close conversation failed", err);

    if (message === "Conversation not found") {
      return withCors(jsonError(message, 404));
    }

    return withCors(jsonError(message, 500));
  }
}
