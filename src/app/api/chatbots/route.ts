import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { chatbotBasicsSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { planContextFromProfile } from "@/lib/plans";
import { canCreateChatbot } from "@/services/usage";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { data, error } = await auth.supabase
      .from("chatbots")
      .select("*")
      .eq("user_id", auth.user!.id)
      .order("created_at", { ascending: false });

    if (error) {
      logger.error("Failed to list chatbots", error);
      return jsonError("Failed to fetch chatbots", 500);
    }

    return jsonOk(data ?? []);
  } catch (err) {
    logger.error("Chatbots GET failed", err);
    return jsonError("Failed to fetch chatbots", 500);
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

    const limit = await canCreateChatbot(
      auth.user!.id,
      profile
        ? planContextFromProfile(profile)
        : { plan: "free", email: auth.user!.email ?? null }
    );

    if (!limit.allowed) {
      return jsonError(
        `Chatbot limit reached (${limit.count}/${limit.limit}). Upgrade your plan to create more.`,
        403
      );
    }

    const { data, error } = await parseJsonBody(request, chatbotBasicsSchema);
    if (error) return error;

    const { data: chatbot, error: insertError } = await auth.supabase
      .from("chatbots")
      .insert({
        user_id: auth.user!.id,
        name: data.name,
        business_name: data.business_name,
        website_url: data.website_url || null,
        business_description: data.business_description ?? null,
        goal: data.goal,
      })
      .select("*")
      .single();

    if (insertError || !chatbot) {
      logger.error("Chatbot create failed", insertError);
      return jsonError("Failed to create chatbot", 500);
    }

    return jsonOk(chatbot, 201);
  } catch (err) {
    logger.error("Chatbots POST failed", err);
    return jsonError("Failed to create chatbot", 500);
  }
}
