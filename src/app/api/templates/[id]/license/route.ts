import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { getAppUrl } from "@/lib/utils";
import { licenseRequestSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { planContextFromProfile } from "@/lib/plans";
import {
  enforceLicensingAccess,
  PlanLimitError,
} from "@/services/plan-enforcement";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id: templateId } = await params;

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("plan, email")
      .eq("id", auth.user!.id)
      .single();

    const planContext = profile
      ? planContextFromProfile(profile)
      : { plan: "free" as const, email: auth.user!.email ?? null };

    try {
      enforceLicensingAccess(planContext);
    } catch (err) {
      const message =
        err instanceof PlanLimitError
          ? err.message
          : "Licensing not available on your plan";
      return jsonError(message, 403);
    }

    const { data: template, error: templateError } = await auth.supabase
      .from("bot_templates")
      .select("*")
      .eq("id", templateId)
      .eq("owner_user_id", auth.user!.id)
      .single();

    if (templateError || !template) {
      return jsonError("Template not found", 404);
    }

    if (!template.licensing_enabled) {
      return jsonError("Licensing is not enabled for this template", 400);
    }

    const { data, error } = await parseJsonBody(request, licenseRequestSchema);
    if (error) return error;

    const invitationToken = crypto.randomUUID();

    const { data: license, error: insertError } = await auth.supabase
      .from("bot_template_licenses")
      .insert({
        template_id: template.id,
        owner_user_id: auth.user!.id,
        client_workspace_id: data.clientWorkspaceId ?? null,
        status: "pending",
        license_type: "monthly",
        monthly_price: data.monthlyPrice ?? template.price_monthly,
        invitation_token: invitationToken,
      })
      .select("*")
      .single();

    if (insertError || !license) {
      logger.error("License create failed", insertError);
      return jsonError("Failed to create license", 500);
    }

    const inviteUrl = `${getAppUrl()}/invite/${invitationToken}`;

    return jsonOk(
      {
        license,
        invitationToken,
        inviteUrl,
        clientEmail: data.clientEmail ?? null,
      },
      201
    );
  } catch (err) {
    logger.error("License POST failed", err);
    return jsonError("Failed to create license", 500);
  }
}
