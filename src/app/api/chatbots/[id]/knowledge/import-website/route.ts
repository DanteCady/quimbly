import { revalidatePath } from "next/cache";
import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { normalizeWebsiteUrl } from "@/lib/url-safety";
import { websiteKnowledgeImportSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { planContextFromProfile } from "@/lib/plans";
import { extractWebsiteContent } from "@/services/knowledge-from-website";
import { persistWebsiteCorpus } from "@/services/website-corpus";
import { enforceLeadCaptureAccess } from "@/services/plan-enforcement";
import { scrapeWebsite } from "@/services/website-scraper";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;
    const { data, error } = await parseJsonBody(request, websiteKnowledgeImportSchema);
    if (error) return error;

    const { data: chatbot, error: chatbotError } = await auth.supabase
      .from("chatbots")
      .select("id, business_name, website_url, business_description")
      .eq("id", id)
      .eq("user_id", auth.user!.id)
      .single();

    if (chatbotError || !chatbot) {
      return jsonError("Chatbot not found", 404);
    }

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("plan, email")
      .eq("id", auth.user!.id)
      .single();

    try {
      enforceLeadCaptureAccess(
        profile
          ? planContextFromProfile(profile)
          : { plan: "free", email: auth.user!.email ?? null }
      );
    } catch (planErr) {
      const message =
        planErr instanceof Error ? planErr.message : "Plan limit reached";
      return jsonError(message, 403);
    }

    const websiteUrl = normalizeWebsiteUrl(data!.websiteUrl);
    const scope = data!.scope ?? "all";
    const scrapeResult = await scrapeWebsite(websiteUrl);
    const extracted = await extractWebsiteContent(
      scrapeResult.pages,
      chatbot.business_name
    );
    await persistWebsiteCorpus(id, scrapeResult.pages, auth.user!.id);

    let imported = 0;
    let businessDescription = chatbot.business_description ?? "";

    if (
      (scope === "all" || scope === "description") &&
      extracted.businessDescription
    ) {
      businessDescription = extracted.businessDescription;
    }

    if (scope === "all" || scope === "knowledge") {
      if (extracted.items.length === 0 && scope === "knowledge") {
        return jsonError("No knowledge could be extracted from that website", 400);
      }

      if (extracted.items.length > 0) {
        const { data: lastItem } = await auth.supabase
          .from("chatbot_knowledge_items")
          .select("sort_order")
          .eq("chatbot_id", id)
          .order("sort_order", { ascending: false })
          .limit(1)
          .maybeSingle();

        let nextSort = (lastItem?.sort_order ?? -1) + 1;
        const rows = extracted.items.map((item) => ({
          chatbot_id: id,
          user_id: auth.user!.id,
          title: item.title,
          content: item.content,
          source_type: "website" as const,
          sort_order: nextSort++,
        }));

        const { error: insertError } = await auth.supabase
          .from("chatbot_knowledge_items")
          .insert(rows);

        if (insertError) {
          logger.error("Website knowledge import insert failed", insertError);
          return jsonError("Failed to save imported knowledge", 500);
        }

        imported = rows.length;
      }
    }

    if (scope === "description" && !extracted.businessDescription) {
      return jsonError("No business description could be extracted from that website", 400);
    }

    const chatbotUpdate: Record<string, string> = {
      updated_at: new Date().toISOString(),
    };

    if (chatbot.website_url !== websiteUrl) {
      chatbotUpdate.website_url = websiteUrl;
    }

    if (
      extracted.businessDescription &&
      (scope === "all" || scope === "description") &&
      businessDescription !== (chatbot.business_description ?? "")
    ) {
      chatbotUpdate.business_description = businessDescription;
    }

    if (Object.keys(chatbotUpdate).length > 1) {
      await auth.supabase
        .from("chatbots")
        .update(chatbotUpdate)
        .eq("id", id)
        .eq("user_id", auth.user!.id);
    }

    revalidatePath(`/dashboard/chatbots/${id}/builder`);

    return jsonOk({
      imported,
      pagesScanned: scrapeResult.pages.length,
      websiteUrl,
      businessDescription:
        scope === "knowledge" ? undefined : businessDescription || undefined,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to import website knowledge";
    logger.error("Website knowledge import failed", err);
    return jsonError(message, 400);
  }
}
