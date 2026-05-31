import OpenAI from "openai";
import { z } from "zod";
import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { logger } from "@/lib/logger";
import { relationName } from "@/lib/supabase/helpers";

const leadAiActionSchema = z.object({
  leadId: z.string().uuid(),
  action: z.enum(["draft_email", "suggest_next_step"]),
});

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    if (!process.env.OPENAI_API_KEY) {
      return jsonError("OpenAI is not configured", 503);
    }

    const { data, error } = await parseJsonBody(request, leadAiActionSchema);
    if (error) return error;

    const { data: lead, error: leadError } = await auth.supabase
      .from("leads")
      .select("*, chatbots(name)")
      .eq("id", data.leadId)
      .eq("user_id", auth.user!.id)
      .single();

    if (leadError || !lead) {
      return jsonError("Lead not found", 404);
    }

    const chatbotName = relationName(lead.chatbots) ?? "your chatbot";
    const context = [
      `Lead name: ${lead.name}`,
      `Email: ${lead.email}`,
      lead.phone ? `Phone: ${lead.phone}` : null,
      `Chatbot: ${chatbotName}`,
      `Source: ${lead.source}`,
      lead.message ? `Message: ${lead.message}` : null,
      `Captured: ${lead.created_at}`,
    ]
      .filter(Boolean)
      .join("\n");

    const prompt =
      data.action === "draft_email"
        ? `Write a short, professional follow-up email to this lead. Use a warm tone, reference their inquiry when available, and include a clear next step. Return only the email body — no subject line, no markdown.

${context}`
        : `Based on this lead, suggest the single best next step for a business owner to move them toward a sale or conversation. Be specific and actionable in 2-4 sentences. Return plain text only.

${context}`;

    const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    const response = await getClient().chat.completions.create({
      model,
      temperature: 0.4,
      max_tokens: 500,
      messages: [
        {
          role: "system",
          content:
            "You help small businesses follow up on chatbot leads with concise, practical copy.",
        },
        { role: "user", content: prompt },
      ],
    });

    const content = response.choices[0]?.message?.content?.trim();
    if (!content) {
      return jsonError("AI returned no content", 502);
    }

    return jsonOk({ content });
  } catch (err) {
    logger.error("Lead AI action failed", err);
    return jsonError("Failed to run AI action", 500);
  }
}
