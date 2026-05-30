import { revalidatePath } from "next/cache";
import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { normalizeWebsiteUrl } from "@/lib/url-safety";
import { websiteKnowledgeImportSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { extractKnowledgeFromPages } from "@/services/knowledge-from-website";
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
      .select("id, business_name, website_url")
      .eq("id", id)
      .eq("user_id", auth.user!.id)
      .single();

    if (chatbotError || !chatbot) {
      return jsonError("Chatbot not found", 404);
    }

    const websiteUrl = normalizeWebsiteUrl(data!.websiteUrl);
    const scrapeResult = await scrapeWebsite(websiteUrl);
    const extracted = await extractKnowledgeFromPages(
      scrapeResult.pages,
      chatbot.business_name
    );

    const rows = extracted.map((item) => ({
      chatbot_id: id,
      user_id: auth.user!.id,
      title: item.title,
      content: item.content,
      source_type: "website" as const,
    }));

    const { error: insertError } = await auth.supabase
      .from("chatbot_knowledge_items")
      .insert(rows);

    if (insertError) {
      logger.error("Website knowledge import insert failed", insertError);
      return jsonError("Failed to save imported knowledge", 500);
    }

    if (chatbot.website_url !== websiteUrl) {
      await auth.supabase
        .from("chatbots")
        .update({
          website_url: websiteUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("user_id", auth.user!.id);
    }

    revalidatePath(`/dashboard/chatbots/${id}/builder`);

    return jsonOk({
      imported: rows.length,
      pagesScanned: scrapeResult.pages.length,
      websiteUrl,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to import website knowledge";
    logger.error("Website knowledge import failed", err);
    return jsonError(message, 400);
  }
}
