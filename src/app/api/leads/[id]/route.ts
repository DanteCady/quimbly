import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { leadUpdateSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function getOwnedLead(
  id: string,
  userId: string,
  supabase: Awaited<ReturnType<typeof requireAuth>>["supabase"]
) {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return data;
}

async function requireLeadCapture() {
  const profile = await getProfile();
  if (!profile) {
    return jsonError("Unauthorized", 401);
  }

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) {
    return jsonError("Upgrade to Pro to manage leads", 403);
  }

  return null;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const planError = await requireLeadCapture();
    if (planError) return planError;

    const { id } = await params;
    const existing = await getOwnedLead(id, auth.user!.id, auth.supabase);
    if (!existing) {
      return jsonError("Lead not found", 404);
    }

    const { data, error } = await parseJsonBody(request, leadUpdateSchema);
    if (error) return error;

    const { data: lead, error: updateError } = await auth.supabase
      .from("leads")
      .update({
        name: data.name,
        email: data.email,
        phone: data.phone?.trim() || null,
        message: data.message?.trim() || null,
      })
      .eq("id", id)
      .eq("user_id", auth.user!.id)
      .select("*")
      .single();

    if (updateError || !lead) {
      logger.error("Lead update failed", updateError);
      return jsonError("Failed to update lead", 500);
    }

    return jsonOk(lead);
  } catch (err) {
    logger.error("Lead PATCH failed", err);
    return jsonError("Failed to update lead", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const planError = await requireLeadCapture();
    if (planError) return planError;

    const { id } = await params;
    const existing = await getOwnedLead(id, auth.user!.id, auth.supabase);
    if (!existing) {
      return jsonError("Lead not found", 404);
    }

    const { error: deleteError } = await auth.supabase
      .from("leads")
      .delete()
      .eq("id", id)
      .eq("user_id", auth.user!.id);

    if (deleteError) {
      logger.error("Lead delete failed", deleteError);
      return jsonError("Failed to delete lead", 500);
    }

    return jsonOk({ deleted: true });
  } catch (err) {
    logger.error("Lead DELETE failed", err);
    return jsonError("Failed to delete lead", 500);
  }
}
