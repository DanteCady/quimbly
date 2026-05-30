import OpenAI from "openai";
import { logger } from "@/lib/logger";
import type { ScrapedPage } from "@/services/website-scraper";

export interface ExtractedKnowledgeItem {
  title: string;
  content: string;
}

const MAX_ITEMS = 12;

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

function buildSourceDocument(pages: ScrapedPage[]): string {
  return pages
    .map(
      (page) =>
        `### Page: ${page.title}\nURL: ${page.url}\n\n${page.text}`
    )
    .join("\n\n---\n\n");
}

export async function extractKnowledgeFromPages(
  pages: ScrapedPage[],
  businessName: string
): Promise<ExtractedKnowledgeItem[]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI is not configured");
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const sourceDocument = buildSourceDocument(pages).slice(0, 16_000);

  const response = await getClient().chat.completions.create({
    model,
    temperature: 0.2,
    max_tokens: 4000,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You extract factual business knowledge for a customer-support chatbot.
Return JSON: { "items": [{ "title": string, "content": string }] }

Rules:
- Create ${MAX_ITEMS} or fewer concise knowledge entries.
- Use ONLY facts explicitly present in the source pages. Do not invent pricing, policies, or guarantees.
- Each title should be a short topic label (e.g. "Business hours", "Services offered").
- Each content field should be 1-4 sentences of plain text, suitable for a chatbot knowledge base.
- Skip navigation boilerplate, cookie banners, and generic marketing fluff.
- Prefer practical details customers ask about: services, hours, location, contact, pricing language (if stated), policies, process, and FAQs.`,
      },
      {
        role: "user",
        content: `Business name: ${businessName}\n\nWebsite content:\n${sourceDocument}`,
      },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("AI extraction returned no results");
  }

  try {
    const parsed = JSON.parse(raw) as { items?: ExtractedKnowledgeItem[] };
    const items = (parsed.items ?? [])
      .filter(
        (item) =>
          typeof item.title === "string" &&
          typeof item.content === "string" &&
          item.title.trim().length > 0 &&
          item.content.trim().length > 0
      )
      .slice(0, MAX_ITEMS)
      .map((item) => ({
        title: item.title.trim().slice(0, 200),
        content: item.content.trim().slice(0, 10_000),
      }));

    if (items.length === 0) {
      throw new Error("No knowledge could be extracted from that website");
    }

    return items;
  } catch (error) {
    logger.error("Failed to parse website knowledge extraction", error);
    throw new Error("Failed to parse extracted knowledge");
  }
}
