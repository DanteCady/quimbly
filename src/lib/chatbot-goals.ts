import type { ChatbotGoal } from "@/types/database";

export const CHATBOT_GOAL_OPTIONS: {
  value: ChatbotGoal;
  label: string;
}[] = [
  { value: "support", label: "Customer support" },
  { value: "sales", label: "Sales assistant" },
  { value: "lead_capture", label: "Lead capture" },
  { value: "faq", label: "FAQ bot" },
  { value: "booking_help", label: "Booking help" },
  { value: "other", label: "Other" },
];

const GOAL_SET = new Set<ChatbotGoal>(
  CHATBOT_GOAL_OPTIONS.map((option) => option.value)
);

export function parseChatbotGoal(
  value: unknown,
  fallback: ChatbotGoal = "support"
): ChatbotGoal {
  if (typeof value === "string" && GOAL_SET.has(value as ChatbotGoal)) {
    return value as ChatbotGoal;
  }
  return fallback;
}

export function chatbotGoalLabel(goal: ChatbotGoal): string {
  return (
    CHATBOT_GOAL_OPTIONS.find((option) => option.value === goal)?.label ?? goal
  );
}
