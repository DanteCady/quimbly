import { Resend } from "resend";
import { logger } from "@/lib/logger";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function fromAddress(): string {
  return process.env.RESEND_FROM_EMAIL ?? "Quimbly <onboarding@resend.dev>";
}

export async function notifyLeadCaptured(lead: {
  name: string;
  email: string;
  chatbotName: string;
  escalationEmail?: string | null;
}): Promise<void> {
  const resend = getResendClient();
  const to = lead.escalationEmail?.trim();

  if (!resend || !to) {
    logger.info("Lead notification skipped — Resend or escalation email not configured", {
      chatbot: lead.chatbotName,
      email: lead.email,
    });
    return;
  }

  const { error } = await resend.emails.send({
    from: fromAddress(),
    to,
    subject: `New lead from ${lead.chatbotName}`,
    html: `
      <p><strong>${lead.name}</strong> left their contact info via your ${lead.chatbotName} chatbot.</p>
      <p>Email: <a href="mailto:${lead.email}">${lead.email}</a></p>
      <p>View leads in your Quimbly dashboard.</p>
    `,
  });

  if (error) {
    logger.error("Lead notification failed", error, {
      chatbot: lead.chatbotName,
      email: lead.email,
    });
  }
}
