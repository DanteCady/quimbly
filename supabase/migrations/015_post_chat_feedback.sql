ALTER TABLE chatbots
  ADD COLUMN IF NOT EXISTS post_chat_feedback_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS post_chat_resolution_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS post_chat_rating_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS post_chat_resolution_prompt TEXT NOT NULL DEFAULT 'Was your issue resolved?',
  ADD COLUMN IF NOT EXISTS post_chat_rating_prompt TEXT NOT NULL DEFAULT 'How would you rate this chat?',
  ADD COLUMN IF NOT EXISTS post_chat_thank_you_message TEXT NOT NULL DEFAULT 'Glad we could help. Start a new chat anytime if you have more questions.';

ALTER TABLE conversations
  ADD COLUMN IF NOT EXISTS rating SMALLINT
  CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5));
