import type { PlanConfig } from "@/lib/plans";

export const AGENCY_INCLUDED_LIVE_CHATBOTS = 5;
export const AGENCY_LIVE_BOT_LICENSE_PRICE = 39;

export interface LiveChatbotCapacity {
  planHasLicensing: boolean;
  liveCount: number;
  included: number;
  licensed: number;
  capacity: number;
  licensePriceMonthly: number;
  canPublishAnother: boolean;
}

export function agencyLiveBotLicensing(plan: PlanConfig) {
  return plan.liveChatbotLicensing ?? null;
}

export function buildLiveChatbotCapacity(
  plan: PlanConfig,
  liveCount: number,
  licensed: number,
  botAlreadyLive: boolean
): LiveChatbotCapacity {
  const licensing = agencyLiveBotLicensing(plan);

  if (!licensing) {
    const limit = plan.chatbots;
    const unlimited = !Number.isFinite(limit);
    return {
      planHasLicensing: false,
      liveCount,
      included: unlimited ? liveCount : limit,
      licensed: 0,
      capacity: unlimited ? Number.POSITIVE_INFINITY : limit,
      licensePriceMonthly: 0,
      canPublishAnother:
        botAlreadyLive || unlimited || liveCount < limit,
    };
  }

  const capacity = licensing.includedLiveChatbots + licensed;
  const canPublishAnother = botAlreadyLive || liveCount < capacity;

  return {
    planHasLicensing: true,
    liveCount,
    included: licensing.includedLiveChatbots,
    licensed,
    capacity,
    licensePriceMonthly: licensing.licensePriceMonthly,
    canPublishAnother,
  };
}

export class LiveBotLicenseRequiredError extends Error {
  readonly licensePrice: number;

  constructor(licensePrice: number) {
    super("Add a live chatbot license to publish this bot.");
    this.name = "LiveBotLicenseRequiredError";
    this.licensePrice = licensePrice;
  }
}
