import { z } from "zod";
import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { createServiceClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";

const acceptLicenseSchema = z.object({
  token: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { data, error } = await parseJsonBody(request, acceptLicenseSchema);
    if (error) return error;

    const supabase = createServiceClient();
    const { data: license, error: licenseError } = await supabase
      .from("bot_template_licenses")
      .select("id, template_id, owner_user_id, licensee_user_id, status")
      .eq("invitation_token", data!.token)
      .maybeSingle();

    if (licenseError || !license) {
      return jsonError("Invitation not found or expired", 404);
    }

    if (license.status !== "pending") {
      return jsonError("This invitation is no longer available", 400);
    }

    if (license.owner_user_id === auth.user!.id) {
      return jsonError("You cannot accept your own license invitation", 400);
    }

    if (license.licensee_user_id && license.licensee_user_id !== auth.user!.id) {
      return jsonError("This invitation was already accepted", 400);
    }

    const { data: updated, error: updateError } = await supabase
      .from("bot_template_licenses")
      .update({
        licensee_user_id: auth.user!.id,
        status: "active",
        invitation_token: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", license.id)
      .eq("status", "pending")
      .select("template_id")
      .single();

    if (updateError || !updated) {
      logger.error("License accept failed", updateError);
      return jsonError("Failed to accept invitation", 500);
    }

    return jsonOk({ templateId: updated.template_id });
  } catch (err) {
    logger.error("License accept failed", err);
    return jsonError("Failed to accept invitation", 500);
  }
}
