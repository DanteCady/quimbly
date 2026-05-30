import type { PlanId } from "@/types/database";

export interface PlanConfig {
  id: PlanId;
  name: string;
  price: number;
  priceLabel: string;
  chatbots: number;
  messagesPerMonth: number;
  leadCapture: boolean;
  conversationHistory: boolean;
  templates: boolean;
  licensing: boolean;
  removeBranding: boolean;
  clientWorkspaces: boolean;
  whiteLabel: boolean;
  prioritySupport: boolean;
  features: string[];
}

export const PLANS: Record<PlanId, PlanConfig> = {
  starter: {
    id: "starter",
    name: "Starter",
    price: 19,
    priceLabel: "$19/mo",
    chatbots: 1,
    messagesPerMonth: 500,
    leadCapture: false,
    conversationHistory: false,
    templates: false,
    licensing: false,
    removeBranding: false,
    clientWorkspaces: false,
    whiteLabel: false,
    prioritySupport: false,
    features: [
      "1 chatbot",
      "500 messages/mo",
      "Basic customization",
      "Quimbly branding",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 49,
    priceLabel: "$49/mo",
    chatbots: 3,
    messagesPerMonth: 5000,
    leadCapture: true,
    conversationHistory: true,
    templates: false,
    licensing: false,
    removeBranding: false,
    clientWorkspaces: false,
    whiteLabel: false,
    prioritySupport: false,
    features: [
      "3 chatbots",
      "5,000 messages/mo",
      "Lead capture",
      "Conversation history",
      "Advanced customization",
    ],
  },
  creator: {
    id: "creator",
    name: "Creator",
    price: 99,
    priceLabel: "$99/mo",
    chatbots: 10,
    messagesPerMonth: 25000,
    leadCapture: true,
    conversationHistory: true,
    templates: true,
    licensing: true,
    removeBranding: true,
    clientWorkspaces: false,
    whiteLabel: false,
    prioritySupport: false,
    features: [
      "10 chatbots",
      "25,000 messages/mo",
      "Reusable bot templates",
      "License templates to clients",
      "Client customization links",
      "Remove Quimbly branding",
    ],
  },
  agency: {
    id: "agency",
    name: "Agency",
    price: 199,
    priceLabel: "$199/mo+",
    chatbots: 50,
    messagesPerMonth: 100000,
    leadCapture: true,
    conversationHistory: true,
    templates: true,
    licensing: true,
    removeBranding: true,
    clientWorkspaces: true,
    whiteLabel: true,
    prioritySupport: true,
    features: [
      "Multi-client workspaces",
      "White-label-ready widgets",
      "Template library",
      "Client management",
      "Priority support",
    ],
  },
};

export const PLAN_ORDER: PlanId[] = ["starter", "pro", "creator", "agency"];

export function getPlan(planId: string | null | undefined): PlanConfig {
  if (planId && planId in PLANS) return PLANS[planId as PlanId];
  return PLANS.starter;
}

export function canAccessFeature(
  planId: PlanId,
  feature: keyof Omit<
    PlanConfig,
    "id" | "name" | "price" | "priceLabel" | "chatbots" | "messagesPerMonth" | "features"
  >
): boolean {
  return getPlan(planId)[feature];
}

export function getStripePriceEnvKey(planId: PlanId): string {
  const map: Record<PlanId, string> = {
    starter: "STRIPE_PRICE_STARTER",
    pro: "STRIPE_PRICE_PRO",
    creator: "STRIPE_PRICE_CREATOR",
    agency: "STRIPE_PRICE_AGENCY",
  };
  return map[planId];
}
