import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { relationName } from "@/lib/supabase/helpers";
import { logger } from "@/lib/logger";
import { z } from "zod";
import OpenAI from "openai";

const leadAiActionSchema = z.object({
  leadId: z.string().uuid(),
  action: z.enum(["draft_email", "suggest_next_step", "client_handoff"]),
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

    const profile = await getProfile();
    if (!profile) return jsonError("Unauthorized", 401);

    const plan = resolvePlan(planContextFromProfile(profile));
    if (data.action === "client_handoff" && !plan.advancedLeadTools) {
      return jsonError("Client handoff requires an Agency plan", 403);
    }

    const { data: lead, error: leadError } = await auth.supabase
      .from("leads")
      .select("*, chatbots(name, client_workspaces(company_name, client_name))")
      .eq("id", data.leadId)
      .eq("user_id", auth.user!.id)
      .single();

    if (leadError || !lead) {
      return jsonError("Lead not found", 404);
    }

    const chatbotName = relationName(lead.chatbots) ?? "your chatbot";
    const workspace = (
      lead.chatbots as {
        client_workspaces?: {
          company_name: string | null;
          client_name: string;
        } | null;
      } | null
    )?.client_workspaces;
    const clientName =
      workspace?.company_name?.trim() ||
      workspace?.client_name?.trim() ||
      null;

    const context = [
      `Lead name: ${lead.name}`,
      `Email: ${lead.email}`,
      lead.phone ? `Phone: ${lead.phone}` : null,
      `Chatbot: ${chatbotName}`,
      clientName ? `Client account: ${clientName}` : null,
      `Source: ${lead.source}`,
      lead.status ? `Pipeline status: ${lead.status}` : null,
      lead.message ? `Message: ${lead.message}` : null,
      lead.notes ? `Internal notes: ${lead.notes}` : null,
      `Captured: ${lead.created_at}`,
    ]
      .filter(Boolean)
      .join("\n");

    const prompt =
      data.action === "draft_email"
        ? `Write a short, professional follow-up email to this lead. Use a warm tone, reference their inquiry when available, and include a clear next step. Return only the email body — no subject line, no markdown.

${context}`
        : data.action === "client_handoff"
          ? `You help an agency account manager hand a qualified chatbot lead to their end client. Write a concise internal handoff note the agency can paste into an email or Slack message to the client. Include who the lead is, what they asked about, recommended next step, and any urgency. Keep it under 150 words. Plain text only.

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
            data.action === "client_handoff"
              ? "You help agencies communicate chatbot leads clearly to their clients."
              : "You help small businesses follow up on chatbot leads with concise, practical copy.",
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
