import { logger } from "@/lib/logger";

export async function notifyLeadCaptured(_lead: {
  name: string;
  email: string;
  chatbotName: string;
  escalationEmail?: string | null;
}): Promise<void> {
  // Resend integration placeholder
  if (!process.env.RESEND_API_KEY) {
    logger.info("Lead notification skipped — RESEND_API_KEY not configured");
    return;
  }
  logger.info("Lead notification queued via Resend placeholder");
}
