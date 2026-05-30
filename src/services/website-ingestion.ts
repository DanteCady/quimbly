import { logger } from "@/lib/logger";

export interface CrawlResult {
  success: boolean;
  pages: { url: string; title: string; content: string }[];
  error?: string;
}

/**
 * Placeholder for website crawling/scraping.
 * Implement sitemap parsing, HTML extraction, and chunking here.
 */
export async function ingestWebsite(url: string): Promise<CrawlResult> {
  logger.info("Website ingestion placeholder invoked", { url });

  return {
    success: false,
    pages: [],
    error:
      "Website crawling is not yet configured. Add manual knowledge or FAQs for now.",
  };
}

export async function queueWebsiteIngestion(
  chatbotId: string,
  userId: string,
  url: string
): Promise<void> {
  logger.info("Website ingestion queued", { chatbotId, userId, url });
  // Future: enqueue background job to crawl and insert knowledge items
}
