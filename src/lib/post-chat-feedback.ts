export interface PostChatFeedbackConfig {
  enabled: boolean;
  resolution_enabled: boolean;
  rating_enabled: boolean;
  resolution_prompt: string;
  rating_prompt: string;
  thank_you_message: string;
}

export const DEFAULT_POST_CHAT_FEEDBACK: PostChatFeedbackConfig = {
  enabled: true,
  resolution_enabled: true,
  rating_enabled: false,
  resolution_prompt: "Was your issue resolved?",
  rating_prompt: "How would you rate this chat?",
  thank_you_message:
    "Glad we could help. Start a new chat anytime if you have more questions.",
};

export function normalizePostChatFeedback(chatbot: {
  post_chat_feedback_enabled?: boolean;
  post_chat_resolution_enabled?: boolean;
  post_chat_rating_enabled?: boolean;
  post_chat_resolution_prompt?: string | null;
  post_chat_rating_prompt?: string | null;
  post_chat_thank_you_message?: string | null;
}): PostChatFeedbackConfig {
  return {
    enabled: chatbot.post_chat_feedback_enabled ?? DEFAULT_POST_CHAT_FEEDBACK.enabled,
    resolution_enabled:
      chatbot.post_chat_resolution_enabled ??
      DEFAULT_POST_CHAT_FEEDBACK.resolution_enabled,
    rating_enabled:
      chatbot.post_chat_rating_enabled ?? DEFAULT_POST_CHAT_FEEDBACK.rating_enabled,
    resolution_prompt:
      String(chatbot.post_chat_resolution_prompt ?? "").trim() ||
      DEFAULT_POST_CHAT_FEEDBACK.resolution_prompt,
    rating_prompt:
      String(chatbot.post_chat_rating_prompt ?? "").trim() ||
      DEFAULT_POST_CHAT_FEEDBACK.rating_prompt,
    thank_you_message:
      String(chatbot.post_chat_thank_you_message ?? "").trim() ||
      DEFAULT_POST_CHAT_FEEDBACK.thank_you_message,
  };
}

export function postChatFeedbackActive(config: PostChatFeedbackConfig): boolean {
  return (
    config.enabled &&
    (config.resolution_enabled || config.rating_enabled)
  );
}
