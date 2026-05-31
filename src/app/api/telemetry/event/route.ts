import { NextResponse } from "next/server";
import {
  jsonError,
  jsonOk,
  parseJsonBody,
  requireAuth,
} from "@/lib/api-utils";
import { planContextFromProfile } from "@/lib/plans";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { trackEvent } from "@/lib/telemetry/track";
import { dashboardTelemetrySchema } from "@/lib/telemetry/validation";

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const rate = await checkRateLimit(
    `telemetry:dashboard:${auth.user.id}:${getClientIp(request)}`,
    60
  );
  if (!rate.allowed) {
    return jsonError("Rate limit exceeded", 429);
  }

  const { data, error } = await parseJsonBody(request, dashboardTelemetrySchema);
  if (error) return error;

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("plan")
    .eq("id", auth.user.id)
    .single();

  await trackEvent({
    name: data!.name,
    userId: auth.user.id,
    chatbotId: data!.chatbotId,
    clientWorkspaceId: data!.clientWorkspaceId,
    source: "dashboard",
    properties: {
      ...data!.properties,
      plan: profile?.plan,
    },
  });

  return jsonOk({ tracked: true });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204 });
}
