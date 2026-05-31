import type { ChatbotGoal, PlanId } from "@/types/database";
import type { BillingInterval } from "@/lib/billing-interval";
import { parseBillingInterval } from "@/lib/billing-interval";

export type OnboardingStepId =
  | "company"
  | "goal"
  | "website"
  | "preview"
  | "plan"
  | "payment"
  | "welcome";

export const ONBOARDING_STEPS: OnboardingStepId[] = [
  "company",
  "goal",
  "website",
  "preview",
  "plan",
  "payment",
  "welcome",
];

export interface OnboardingState {
  step?: OnboardingStepId;
  goal?: ChatbotGoal;
  website_url?: string;
  selected_plan?: PlanId;
  billing_interval?: BillingInterval;
}

export interface OnboardingGoalOption {
  id: ChatbotGoal;
  label: string;
  description: string;
  sampleQuestion: string;
  sampleAnswer: string;
}

export const ONBOARDING_GOALS: OnboardingGoalOption[] = [
  {
    id: "support",
    label: "Customer support",
    description: "Answer common questions so your team can focus on complex issues.",
    sampleQuestion: "What are your business hours?",
    sampleAnswer: "We're open Monday–Friday, 9am–6pm. Need help outside those hours? Leave your email and we'll get back to you.",
  },
  {
    id: "lead_capture",
    label: "Capture leads",
    description: "Turn visitors into qualified leads before they leave your site.",
    sampleQuestion: "Can someone call me back about pricing?",
    sampleAnswer: "Absolutely — share your name and email and our team will reach out within one business day.",
  },
  {
    id: "faq",
    label: "FAQ & self-service",
    description: "Help visitors find answers instantly from your website content.",
    sampleQuestion: "Do you offer installation?",
    sampleAnswer: "Yes — we handle full installation and walk you through setup. Most projects are completed within 48 hours.",
  },
  {
    id: "sales",
    label: "Sales & discovery",
    description: "Guide prospects toward the right product or next step.",
    sampleQuestion: "Which plan is best for a small team?",
    sampleAnswer: "For teams getting started, our Starter plan covers one chatbot with plenty of monthly messages. I can connect you with sales for a tailored recommendation.",
  },
];

export const STEP_META: Record<
  OnboardingStepId,
  { title: string; subtitle: string }
> = {
  company: {
    title: "Let's meet your business",
    subtitle: "We'll personalize your chatbot setup around you.",
  },
  goal: {
    title: "What should your chatbot do first?",
    subtitle: "Pick the outcome that matters most right now.",
  },
  website: {
    title: "Where will visitors find you?",
    subtitle: "We'll use your site to train smarter answers.",
  },
  preview: {
    title: "Here's a glimpse of your assistant",
    subtitle: "After checkout, you'll train it on your real content.",
  },
  plan: {
    title: "Choose your launch plan",
    subtitle: "Pick the tier that fits how you grow. All plans require a card on file — Free is not charged today.",
  },
  payment: {
    title: "Add your payment method",
    subtitle:
      "Secure your account with a card on file. Free plans are not charged — paid plans bill after checkout.",
  },
  welcome: {
    title: "You're ready to launch",
    subtitle: "Your workspace is unlocked — let's build your first chatbot.",
  },
};

export function nextStep(step: OnboardingStepId): OnboardingStepId | null {
  const index = ONBOARDING_STEPS.indexOf(step);
  if (index < 0 || index >= ONBOARDING_STEPS.length - 1) return null;
  return ONBOARDING_STEPS[index + 1]!;
}

export function stepIndex(step: OnboardingStepId): number {
  return ONBOARDING_STEPS.indexOf(step);
}

export function parseOnboardingState(raw: unknown): OnboardingState {
  if (!raw || typeof raw !== "object") return {};
  const value = raw as Record<string, unknown>;
  const step = value.step;
  const validSteps: OnboardingStepId[] = ONBOARDING_STEPS;
  return {
    step:
      typeof step === "string" && validSteps.includes(step as OnboardingStepId)
        ? (step as OnboardingStepId)
        : undefined,
    goal:
      typeof value.goal === "string"
        ? (value.goal as ChatbotGoal)
        : undefined,
    website_url:
      typeof value.website_url === "string" ? value.website_url : undefined,
    selected_plan:
      typeof value.selected_plan === "string"
        ? (value.selected_plan as PlanId)
        : undefined,
    billing_interval:
      typeof value.billing_interval === "string"
        ? parseBillingInterval(value.billing_interval)
        : undefined,
  };
}

export function getEffectiveStep(state: OnboardingState): OnboardingStepId {
  return state.step ?? "company";
}
