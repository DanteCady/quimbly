import OpenAI from "openai";
import { logger } from "@/lib/logger";
import type { ScrapedPage } from "@/services/website-scraper";

export interface ExtractedKnowledgeItem {
  title: string;
  content: string;
}

export interface ExtractedWebsiteContent {
  businessDescription: string;
  items: ExtractedKnowledgeItem[];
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

export async function extractWebsiteContent(
  pages: ScrapedPage[],
  businessName: string
): Promise<ExtractedWebsiteContent> {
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
        content: `You extract factual business information for a customer-support chatbot from website content.
Return JSON: {
  "businessDescription": string,
  "items": [{ "title": string, "content": string }]
}

Rules for businessDescription:
- Write 2-4 sentences summarizing what the business does, who it serves, and key services — using ONLY facts from the source.
- Plain text, no bullet points. Suitable for the chatbot "Business description" field.

Rules for items:
- Create ${MAX_ITEMS} or fewer concise knowledge entries.
- Use ONLY facts explicitly present in the source pages. Do not invent pricing, policies, or guarantees.
- Each title should be a short topic label (e.g. "Business hours", "Services offered").
- Each content field should be 1-4 sentences of plain text.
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
    const parsed = JSON.parse(raw) as {
      businessDescription?: string;
      items?: ExtractedKnowledgeItem[];
    };

    const businessDescription =
      typeof parsed.businessDescription === "string"
        ? parsed.businessDescription.trim().slice(0, 5000)
        : "";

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

    if (!businessDescription && items.length === 0) {
      throw new Error("No content could be extracted from that website");
    }

    return { businessDescription, items };
  } catch (error) {
    if (error instanceof Error && error.message.includes("No content could")) {
      throw error;
    }
    logger.error("Failed to parse website content extraction", error);
    throw new Error("Failed to parse extracted website content");
  }
}

/** @deprecated Use extractWebsiteContent */
export async function extractKnowledgeFromPages(
  pages: ScrapedPage[],
  businessName: string
): Promise<ExtractedKnowledgeItem[]> {
  const { items } = await extractWebsiteContent(pages, businessName);
  if (items.length === 0) {
    throw new Error("No knowledge could be extracted from that website");
  }
  return items;
}
