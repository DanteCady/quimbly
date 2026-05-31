import { createServiceClient } from "@/lib/supabase/admin";
import {
  buildWebsiteCorpus,
  MAX_WEBSITE_CORPUS_CHARS,
} from "@/services/knowledge-from-website";
import { scrapeWebsite, type ScrapedPage } from "@/services/website-scraper";
import type { Chatbot } from "@/types/database";

export function corpusFromPages(pages: ScrapedPage[]): string {
  return buildWebsiteCorpus(pages);
}

export async function persistWebsiteCorpus(
  chatbotId: string,
  pages: ScrapedPage[]
): Promise<string> {
  const corpus = corpusFromPages(pages);
  const supabase = createServiceClient();
  const syncedAt = new Date().toISOString();

  await supabase
    .from("chatbots")
    .update({
      website_knowledge_corpus: corpus || null,
      website_knowledge_synced_at: syncedAt,
      updated_at: syncedAt,
    })
    .eq("id", chatbotId);

  return corpus;
}

export async function resolveWebsiteCorpusForChat(
  chatbot: Chatbot
): Promise<string | null> {
  const existing = chatbot.website_knowledge_corpus?.trim();
  if (existing) {
    return existing.slice(0, MAX_WEBSITE_CORPUS_CHARS);
  }

  if (!chatbot.website_url?.trim()) {
    return null;
  }

  try {
    const scrapeResult = await scrapeWebsite(chatbot.website_url);
    const corpus = await persistWebsiteCorpus(chatbot.id, scrapeResult.pages);
    return corpus.trim() ? corpus : null;
  } catch {
    return null;
  }
}
