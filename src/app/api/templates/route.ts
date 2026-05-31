import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { templateSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { planContextFromProfile } from "@/lib/plans";
import {
  enforceTemplateAccess,
  PlanLimitError,
} from "@/services/plan-enforcement";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("plan, email")
      .eq("id", auth.user!.id)
      .single();

    const planContext = profile
      ? planContextFromProfile(profile)
      : { plan: "free" as const, email: auth.user!.email ?? null };

    try {
      enforceTemplateAccess(planContext);
    } catch (err) {
      if (err instanceof PlanLimitError) {
        return jsonOk([]);
      }
      throw err;
    }

    const { data, error } = await auth.supabase
      .from("bot_templates")
      .select("*")
      .eq("owner_user_id", auth.user!.id)
      .order("created_at", { ascending: false });

    if (error) {
      logger.error("Failed to list templates", error);
      return jsonError("Failed to fetch templates", 500);
    }

    return jsonOk(data ?? []);
  } catch (err) {
    logger.error("Templates GET failed", err);
    return jsonError("Failed to fetch templates", 500);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("plan, email")
      .eq("id", auth.user!.id)
      .single();

    const planContext = profile
      ? planContextFromProfile(profile)
      : { plan: "free" as const, email: auth.user!.email ?? null };

    try {
      enforceTemplateAccess(planContext);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Plan limit reached";
      return jsonError(message, 403);
    }

    const { data, error } = await parseJsonBody(request, templateSchema);
    if (error) return error;

    const { data: template, error: insertError } = await auth.supabase
      .from("bot_templates")
      .insert({
        owner_user_id: auth.user!.id,
        name: data.name,
        description: data.description ?? null,
        niche: data.niche ?? null,
        visibility: data.visibility,
        base_prompt: data.base_prompt ?? null,
        default_welcome_message: data.default_welcome_message,
        default_placeholder_text: data.default_placeholder_text,
        default_tone: data.default_tone,
        default_goal: data.default_goal,
        default_fallback_message: data.default_fallback_message,
        default_primary_color: data.default_primary_color,
        feature_pre_chat_gate: data.feature_pre_chat_gate,
        feature_lead_capture: data.feature_lead_capture,
        starter_knowledge: data.starter_knowledge,
        licensing_enabled: data.licensing_enabled,
        price_monthly: data.price_monthly ?? null,
      })
      .select("*")
      .single();

    if (insertError || !template) {
      logger.error("Template create failed", insertError);
      return jsonError("Failed to create template", 500);
    }

    return jsonOk(template, 201);
  } catch (err) {
    logger.error("Templates POST failed", err);
    return jsonError("Failed to create template", 500);
  }
}
