import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import {
  jsonError,
  jsonOk,
  parseJsonBody,
  withWidgetCors,
} from "@/lib/api-utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { trackEvent } from "@/lib/telemetry/track";
import { widgetTelemetrySchema } from "@/lib/telemetry/validation";

export async function OPTIONS() {
  return withWidgetCors(new NextResponse(null, { status: 204 }));
}

export async function POST(request: Request) {
  try {
    const { data, error } = await parseJsonBody(request, widgetTelemetrySchema);
    if (error) return withWidgetCors(error);

    const rate = await checkRateLimit(
      `telemetry:widget:${data!.chatbotId}:${getClientIp(request)}`,
      120
    );
    if (!rate.allowed) {
      return withWidgetCors(jsonError("Rate limit exceeded", 429));
    }

    const supabase = createServiceClient();
    const { data: chatbot, error: chatbotError } = await supabase
      .from("chatbots")
      .select("id, user_id, status, allowed_domains")
      .eq("id", data!.chatbotId)
      .single();

    if (chatbotError || !chatbot) {
      return withWidgetCors(jsonError("Chatbot not found", 404));
    }

    if (chatbot.status !== "live") {
      return withWidgetCors(jsonError("Chatbot is not live", 403));
    }

    const origin = request.headers.get("origin");
    if (chatbot.allowed_domains?.length && origin) {
      try {
        const host = new URL(origin).hostname;
        const allowed = chatbot.allowed_domains.some(
          (domain: string) => host === domain || host.endsWith(`.${domain}`)
        );
        if (!allowed) {
          return withWidgetCors(jsonError("Origin not allowed", 403));
        }
      } catch {
        return withWidgetCors(jsonError("Invalid origin", 403));
      }
    }

    let domain: string | undefined;
    if (origin) {
      try {
        domain = new URL(origin).hostname;
      } catch {
        domain = undefined;
      }
    }

    await trackEvent({
      name: data!.name,
      userId: chatbot.user_id,
      chatbotId: chatbot.id,
      source: "widget",
      properties: {
        ...data!.properties,
        visitor_id: data!.visitorId,
        domain,
      },
    });

    return withWidgetCors(jsonOk({ tracked: true }));
  } catch {
    return withWidgetCors(jsonError("Telemetry failed", 500));
  }
}
