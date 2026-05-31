import type { PlanId } from "@/types/database";
import { PLANS, PLAN_ORDER, SUPPORT_SLA } from "@/lib/plans";

/** Short feature list for landing and pricing cards — full detail lives in the comparison table. */
export const PLAN_HIGHLIGHTS: Record<PlanId, string[]> = {
  free: [
    "1 chatbot for your website",
    "100 messages/mo",
    "Manual FAQs & knowledge",
    "Widget embed",
  ],
  starter: [
    "1 chatbot for your website",
    "1,000 messages/mo",
    "Custom welcome message",
    "Domain allowlist",
  ],
  pro: [
    "5,000 messages/mo",
    "Lead capture & pre-chat forms",
    "AI website import & live sync",
    "Custom bubble & form styling",
  ],
  creator: [
    "5 chatbots for templates & niches",
    "25,000 messages/mo",
    "Visual template builder",
    "Reusable bot templates",
  ],
  agency: [
    "5 live chatbots included (+$39/mo each extra)",
    "100,000 messages/mo",
    "Multi-client workspaces",
    "Advanced lead CRM & pipeline",
    "White-label-ready widgets",
  ],
};

export type ComparisonCell = boolean | string;

export interface ComparisonFeature {
  label: string;
  category: string;
  hint?: string;
  values: Record<PlanId, ComparisonCell>;
  valueSubscripts?: Partial<Record<PlanId, string>>;
}

export const PLAN_COMPARISON: ComparisonFeature[] = [
  {
    label: "Chatbots",
    category: "Usage",
    hint: "Agency plans bill live bots only — draft chatbots are unlimited.",
    values: {
      free: "1",
      starter: "1",
      pro: "1",
      creator: "5",
      agency: "5 live included",
    },
    valueSubscripts: {
      agency: "+$39/mo per additional live bot",
    },
  },
  {
    label: "Messages per month",
    category: "Usage",
    values: {
      free: "100",
      starter: "1,000",
      pro: "5,000",
      creator: "25,000",
      agency: "100,000",
    },
  },
  {
    label: "Manual FAQs & knowledge",
    category: "Knowledge",
    values: {
      free: true,
      starter: true,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Drag to reorder knowledge",
    category: "Knowledge",
    values: {
      free: true,
      starter: true,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "AI website import",
    category: "Knowledge",
    values: {
      free: false,
      starter: false,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Live website sync for chat",
    category: "Knowledge",
    values: {
      free: false,
      starter: false,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Widget embed",
    category: "Widget",
    values: {
      free: true,
      starter: true,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Custom welcome message",
    category: "Widget",
    values: {
      free: false,
      starter: true,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Domain allowlist",
    category: "Widget",
    values: {
      free: false,
      starter: true,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Custom bubble & form styling",
    category: "Widget",
    values: {
      free: false,
      starter: false,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Lead capture & pre-chat forms",
    category: "Growth",
    values: {
      free: false,
      starter: false,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Advanced lead CRM & pipeline",
    category: "Growth",
    values: {
      free: false,
      starter: false,
      pro: false,
      creator: false,
      agency: true,
    },
  },
  {
    label: "Drag to reorder forms",
    category: "Growth",
    values: {
      free: false,
      starter: false,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Conversation history",
    category: "Growth",
    values: {
      free: false,
      starter: false,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Digital user tracking",
    category: "Growth",
    values: {
      free: false,
      starter: false,
      pro: true,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Visual template builder",
    category: "Templates",
    values: {
      free: false,
      starter: false,
      pro: false,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Reusable bot templates",
    category: "Templates",
    values: {
      free: false,
      starter: false,
      pro: false,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Remove Quimbly branding",
    category: "Branding",
    values: {
      free: false,
      starter: false,
      pro: false,
      creator: true,
      agency: true,
    },
  },
  {
    label: "Multi-client workspaces",
    category: "Templates",
    values: {
      free: false,
      starter: false,
      pro: false,
      creator: false,
      agency: true,
    },
  },
  {
    label: "White-label-ready widgets",
    category: "Branding",
    values: {
      free: false,
      starter: false,
      pro: false,
      creator: false,
      agency: true,
    },
  },
  {
    label: "Email support",
    category: "Support",
    hint: "Guaranteed first-response times for support@quimbly.app tickets.",
    values: Object.fromEntries(
      PLAN_ORDER.map((planId) => [planId, SUPPORT_SLA[PLANS[planId].supportTier].shortLabel])
    ) as Record<PlanId, string>,
    valueSubscripts: Object.fromEntries(
      PLAN_ORDER.map((planId) => [planId, SUPPORT_SLA[PLANS[planId].supportTier].description])
    ) as Record<PlanId, string>,
  },
  {
    label: "Quimbly branding on widget",
    category: "Branding",
    values: {
      free: true,
      starter: true,
      pro: true,
      creator: false,
      agency: false,
    },
  },
];
