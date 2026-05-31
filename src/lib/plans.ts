import type { PlanId } from "@/types/database";
import { isDemoEmail } from "@/lib/demo-account";
import type { BillingInterval } from "@/lib/billing-interval";

export interface PlanContext {
  plan: PlanId;
  email?: string | null;
}

export type PaidPlanId = Exclude<PlanId, "free">;

export type SupportTier = "standard" | "medium" | "high" | "priority";

export const SUPPORT_SLA: Record<
  SupportTier,
  { label: string; shortLabel: string; description: string }
> = {
  standard: {
    label: "Standard email support",
    shortLabel: "Standard",
    description: "Email replies within 2 business days.",
  },
  medium: {
    label: "Medium support",
    shortLabel: "Medium",
    description: "Email replies within 1–2 business days.",
  },
  high: {
    label: "High support",
    shortLabel: "High",
    description: "Email replies within 1 business day.",
  },
  priority: {
    label: "Priority support",
    shortLabel: "Priority",
    description: "Front-of-queue email — replies within 4 business hours on business days.",
  },
};

export interface LiveChatbotLicensingConfig {
  includedLiveChatbots: number;
  licensePriceMonthly: number;
}

export interface PlanConfig {
  id: PlanId;
  name: string;
  audience: string;
  summary: string;
  price: number;
  priceLabel: string;
  /** Annual total when paying yearly (2 months free vs monthly × 12). */
  yearlyPrice?: number;
  chatbots: number;
  messagesPerMonth: number;
  leadCapture: boolean;
  advancedLeadTools: boolean;
  conversationHistory: boolean;
  visitorTracking: boolean;
  templates: boolean;
  licensing: boolean;
  removeBranding: boolean;
  clientWorkspaces: boolean;
  whiteLabel: boolean;
  supportTier: SupportTier;
  visualBuilder: boolean;
  widgetCustomization: boolean;
  websiteKnowledge: boolean;
  liveWebsiteSync: boolean;
  liveChatbotLicensing?: LiveChatbotLicensingConfig;
  features: string[];
}

export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    audience: "Try it out",
    summary: "Test Quimbly on your site before you commit.",
    price: 0,
    priceLabel: "Free",
    chatbots: 1,
    messagesPerMonth: 100,
    leadCapture: false,
    advancedLeadTools: false,
    conversationHistory: false,
    visitorTracking: false,
    templates: false,
    licensing: false,
    removeBranding: false,
    clientWorkspaces: false,
    whiteLabel: false,
    supportTier: "standard",
    visualBuilder: false,
    widgetCustomization: false,
    websiteKnowledge: false,
    liveWebsiteSync: false,
    features: [
      "1 chatbot for your website",
      "100 messages/mo",
      "Manual FAQs & knowledge",
      "Drag to reorder knowledge",
      "Widget embed",
      "Quimbly branding",
    ],
  },
  starter: {
    id: "starter",
    name: "Starter",
    audience: "One business",
    summary: "Everything you need to launch a chatbot on your site.",
    price: 19,
    priceLabel: "$19/mo",
    yearlyPrice: 190,
    chatbots: 1,
    messagesPerMonth: 1000,
    leadCapture: false,
    advancedLeadTools: false,
    conversationHistory: false,
    visitorTracking: false,
    templates: false,
    licensing: false,
    removeBranding: false,
    clientWorkspaces: false,
    whiteLabel: false,
    supportTier: "standard",
    visualBuilder: false,
    widgetCustomization: false,
    websiteKnowledge: false,
    liveWebsiteSync: false,
    features: [
      "1 chatbot for your website",
      "1,000 messages/mo",
      "Custom welcome message",
      "Drag to reorder knowledge",
      "Domain allowlist",
      "Quimbly branding",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    audience: "Growing businesses",
    summary: "Capture leads and see what visitors are asking.",
    price: 49,
    priceLabel: "$49/mo",
    yearlyPrice: 490,
    chatbots: 1,
    messagesPerMonth: 5000,
    leadCapture: true,
    advancedLeadTools: false,
    conversationHistory: true,
    visitorTracking: true,
    templates: false,
    licensing: false,
    removeBranding: false,
    clientWorkspaces: false,
    whiteLabel: false,
    supportTier: "medium",
    visualBuilder: false,
    widgetCustomization: true,
    websiteKnowledge: true,
    liveWebsiteSync: true,
    features: [
      "1 chatbot for your website",
      "5,000 messages/mo",
      "Lead capture & pre-chat forms",
      "Drag to reorder forms & knowledge",
      "AI website import",
      "Live website sync for chat",
      "Conversation history",
      "Digital user tracking",
      "Custom bubble & form styling",
      "Medium support — 1–2 business day email SLA",
    ],
  },
  creator: {
    id: "creator",
    name: "Creator",
    audience: "Template sellers",
    summary: "Build reusable templates and deploy niche bots faster.",
    price: 99,
    priceLabel: "$99/mo",
    yearlyPrice: 990,
    chatbots: 5,
    messagesPerMonth: 25000,
    leadCapture: true,
    advancedLeadTools: false,
    conversationHistory: true,
    visitorTracking: true,
    templates: true,
    licensing: false,
    removeBranding: true,
    clientWorkspaces: false,
    whiteLabel: false,
    supportTier: "high",
    visualBuilder: true,
    widgetCustomization: true,
    websiteKnowledge: true,
    liveWebsiteSync: true,
    features: [
      "5 chatbots for templates & niches",
      "25,000 messages/mo",
      "Visual template builder",
      "Reusable bot templates",
      "Remove Quimbly branding",
      "High support — 1 business day email SLA",
    ],
  },
  agency: {
    id: "agency",
    name: "Agency",
    audience: "Agencies & consultants",
    summary: "Manage many clients from one workspace.",
    price: 199,
    priceLabel: "$199/mo+",
    yearlyPrice: 1990,
    chatbots: 5,
    messagesPerMonth: 100000,
    leadCapture: true,
    advancedLeadTools: true,
    conversationHistory: true,
    visitorTracking: true,
    templates: true,
    licensing: false,
    removeBranding: true,
    clientWorkspaces: true,
    whiteLabel: true,
    supportTier: "priority",
    visualBuilder: true,
    widgetCustomization: true,
    websiteKnowledge: true,
    liveWebsiteSync: true,
    liveChatbotLicensing: {
      includedLiveChatbots: 5,
      licensePriceMonthly: 39,
    },
    features: [
      "5 live chatbots included",
      "Additional live bots $39/mo each",
      "100,000 messages/mo",
      "Visual template builder",
      "Multi-client workspaces",
      "Advanced lead CRM & pipeline",
      "White-label-ready widgets",
      "Priority support — 4 business hour email SLA",
    ],
  },
};

export const DEMO_PLAN: PlanConfig = {
  id: "agency",
  name: "Demo",
  audience: "Local testing",
  summary: "Full platform access for development.",
  price: 0,
  priceLabel: "Full access",
  chatbots: Number.POSITIVE_INFINITY,
  messagesPerMonth: Number.POSITIVE_INFINITY,
  leadCapture: true,
  advancedLeadTools: true,
  conversationHistory: true,
  visitorTracking: true,
  templates: true,
  licensing: false,
  removeBranding: true,
  clientWorkspaces: true,
  whiteLabel: true,
  supportTier: "priority",
  visualBuilder: true,
  widgetCustomization: true,
  websiteKnowledge: true,
  liveWebsiteSync: true,
  features: [
    "Unlimited chatbots & messages",
    "All Pro, Creator, and Agency features",
    "Demo account — for local testing only",
  ],
};

export const PLAN_ORDER: PlanId[] = ["free", "starter", "pro", "creator", "agency"];

export const PAID_PLAN_ORDER: PaidPlanId[] = ["starter", "pro", "creator", "agency"];

export function isPaidPlan(planId: PlanId): planId is PaidPlanId {
  return planId !== "free";
}

export function getPlan(planId: string | null | undefined): PlanConfig {
  if (planId && planId in PLANS) return PLANS[planId as PlanId];
  return PLANS.free;
}

export function resolvePlan(context: PlanContext | PlanId): PlanConfig {
  if (typeof context === "string") {
    return getPlan(context);
  }
  if (isDemoEmail(context.email)) {
    return DEMO_PLAN;
  }
  return getPlan(context.plan);
}

export function planContextFromProfile(profile: {
  plan: PlanId;
  email: string;
}): PlanContext {
  return { plan: profile.plan, email: profile.email };
}

export function isWithinPlanLimit(used: number, limit: number): boolean {
  return !Number.isFinite(limit) || used < limit;
}

export function canAccessFeature(
  context: PlanContext | PlanId,
  feature: keyof Omit<
    PlanConfig,
    | "id"
    | "name"
    | "audience"
    | "summary"
    | "price"
    | "priceLabel"
    | "yearlyPrice"
    | "chatbots"
    | "messagesPerMonth"
    | "features"
    | "supportTier"
    | "liveChatbotLicensing"
  >
): boolean {
  return resolvePlan(context)[feature];
}

export function getPlanSupportTier(context: PlanContext | PlanId): SupportTier {
  return resolvePlan(context).supportTier;
}

export function getPlanTier(planId: PlanId): number {
  return PLAN_ORDER.indexOf(planId);
}

export function isPlanUpgrade(from: PlanId, to: PlanId): boolean {
  return getPlanTier(to) > getPlanTier(from);
}

export function isPlanDowngrade(from: PlanId, to: PlanId): boolean {
  return getPlanTier(to) < getPlanTier(from);
}

export function getStripePriceEnvKey(
  planId: PaidPlanId,
  interval: BillingInterval = "monthly"
): string {
  const map: Record<PaidPlanId, string> = {
    starter: "STRIPE_PRICE_STARTER",
    pro: "STRIPE_PRICE_PRO",
    creator: "STRIPE_PRICE_CREATOR",
    agency: "STRIPE_PRICE_AGENCY",
  };
  return interval === "yearly" ? `${map[planId]}_YEARLY` : map[planId];
}

export function getAgencyLiveBotPriceEnvKey(): string {
  return "STRIPE_PRICE_AGENCY_LIVE_BOT";
}
