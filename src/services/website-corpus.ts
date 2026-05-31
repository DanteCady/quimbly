import { createServiceClient } from "@/lib/supabase/admin";
import { isWebsiteCorpusStale } from "@/lib/live-website-sync";
import {
  buildWebsiteCorpus,
  MAX_WEBSITE_CORPUS_CHARS,
} from "@/services/knowledge-from-website";
import { scrapeWebsite, type ScrapedPage } from "@/services/website-scraper";
import type { Chatbot } from "@/types/database";

export interface WebsiteCorpusOptions {
  websiteKnowledgeAllowed: boolean;
  liveWebsiteSyncAllowed: boolean;
}

export function corpusFromPages(pages: ScrapedPage[]): string {
  return buildWebsiteCorpus(pages);
}

export async function persistWebsiteCorpus(
  chatbotId: string,
  pages: ScrapedPage[],
  userId?: string
): Promise<string> {
  const corpus = corpusFromPages(pages);
  const supabase = createServiceClient();
  const syncedAt = new Date().toISOString();

  let query = supabase
    .from("chatbots")
    .update({
      website_knowledge_corpus: corpus || null,
      website_knowledge_synced_at: syncedAt,
      updated_at: syncedAt,
    })
    .eq("id", chatbotId);

  if (userId) {
    query = query.eq("user_id", userId);
  }

  const { error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  return corpus;
}

async function refreshWebsiteCorpus(chatbot: Chatbot): Promise<string | null> {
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

export async function resolveWebsiteCorpusForChat(
  chatbot: Chatbot,
  options: WebsiteCorpusOptions
): Promise<string | null> {
  if (!options.websiteKnowledgeAllowed || !chatbot.website_url?.trim()) {
    return null;
  }

  const existing = chatbot.website_knowledge_corpus?.trim();
  const liveSyncActive =
    options.liveWebsiteSyncAllowed && chatbot.live_website_sync_enabled;
  const shouldRefresh =
    liveSyncActive && isWebsiteCorpusStale(chatbot.website_knowledge_synced_at);

  if (existing && !shouldRefresh) {
    return existing.slice(0, MAX_WEBSITE_CORPUS_CHARS);
  }

  if (shouldRefresh || !existing) {
    return refreshWebsiteCorpus(chatbot);
  }

  return existing.slice(0, MAX_WEBSITE_CORPUS_CHARS);
}
