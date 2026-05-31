import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { leadAgencyUpdateSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const profile = await getProfile();
    if (!profile) return jsonError("Unauthorized", 401);

    const plan = resolvePlan(planContextFromProfile(profile));
    if (!plan.advancedLeadTools) {
      return jsonError("Advanced lead tools require an Agency plan", 403);
    }

    const { id } = await params;
    const { data, error } = await parseJsonBody(request, leadAgencyUpdateSchema);
    if (error) return error;

    const updates: Record<string, string | null> = {};
    if (data!.status !== undefined) updates.status = data!.status;
    if (data!.notes !== undefined) updates.notes = data!.notes?.trim() || null;

    const { data: lead, error: updateError } = await auth.supabase
      .from("leads")
      .update(updates)
      .eq("id", id)
      .eq("user_id", auth.user!.id)
      .select("*")
      .single();

    if (updateError || !lead) {
      logger.error("Lead CRM update failed", updateError);
      return jsonError("Lead not found", 404);
    }

    return jsonOk(lead);
  } catch (err) {
    logger.error("Lead CRM PATCH failed", err);
    return jsonError("Failed to update lead", 500);
  }
}
