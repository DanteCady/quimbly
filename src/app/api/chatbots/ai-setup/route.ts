import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { normalizeWebsiteUrl } from "@/lib/url-safety";
import { aiChatbotSetupSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { planContextFromProfile } from "@/lib/plans";
import { extractWebsiteContent } from "@/services/knowledge-from-website";
import { persistWebsiteCorpus } from "@/services/website-corpus";
import { enforceLeadCaptureAccess } from "@/services/plan-enforcement";
import { canCreateChatbot } from "@/services/usage";
import { scrapeWebsite } from "@/services/website-scraper";

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { data, error } = await parseJsonBody(request, aiChatbotSetupSchema);
    if (error) return error;

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("plan, email")
      .eq("id", auth.user!.id)
      .single();

    const planContext = profile
      ? planContextFromProfile(profile)
      : { plan: "free" as const, email: auth.user!.email ?? null };

    try {
      enforceLeadCaptureAccess(planContext);
    } catch (planErr) {
      const message =
        planErr instanceof Error ? planErr.message : "Plan limit reached";
      return jsonError(message, 403);
    }

    const limit = await canCreateChatbot(auth.user!.id, planContext);
    if (!limit.allowed) {
      return jsonError("Chatbot limit reached for your plan", 403);
    }

    const websiteUrl = normalizeWebsiteUrl(data!.websiteUrl);
    const scrapeResult = await scrapeWebsite(websiteUrl);
    const extracted = await extractWebsiteContent(scrapeResult.pages);

    const welcomeMessage = extracted.businessName
      ? `Hi! Ask me anything about ${extracted.businessName}.`
      : "Hi! How can I help you today?";

    const { data: chatbot, error: insertError } = await auth.supabase
      .from("chatbots")
      .insert({
        user_id: auth.user!.id,
        name: extracted.chatbotName,
        business_name: extracted.businessName,
        business_description: extracted.businessDescription || null,
        website_url: websiteUrl,
        goal: extracted.goal,
        welcome_message: welcomeMessage,
        placeholder_text: "Type a message...",
        primary_color: "#6366f1",
        avatar_text: extracted.businessName.charAt(0).toUpperCase() || "Q",
        position: "bottom-right",
        tone: "friendly",
        fallback_message:
          "I'm not sure about that. Would you like to leave your contact info?",
        lead_capture_enabled: false,
        status: "draft",
      })
      .select("id")
      .single();

    if (insertError || !chatbot) {
      logger.error("AI chatbot setup insert failed", insertError);
      return jsonError("Failed to create chatbot", 500);
    }

    await persistWebsiteCorpus(chatbot.id, scrapeResult.pages, auth.user!.id);

    let knowledgeImported = 0;
    if (extracted.items.length > 0) {
      const rows = extracted.items.map((item, index) => ({
        chatbot_id: chatbot.id,
        user_id: auth.user!.id,
        title: item.title,
        content: item.content,
        source_type: "website" as const,
        sort_order: index,
      }));

      const { error: knowledgeError } = await auth.supabase
        .from("chatbot_knowledge_items")
        .insert(rows);

      if (knowledgeError) {
        logger.error("AI chatbot knowledge insert failed", knowledgeError);
        return jsonError("Chatbot created but knowledge import failed", 500);
      }

      knowledgeImported = rows.length;
    }

    return jsonOk({
      chatbotId: chatbot.id,
      businessName: extracted.businessName,
      chatbotName: extracted.chatbotName,
      recommendedGoal: extracted.goal,
      knowledgeImported,
      pagesScanned: scrapeResult.pages.length,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create chatbot from website";
    logger.error("AI chatbot setup failed", err);
    return jsonError(message, 400);
  }
}
