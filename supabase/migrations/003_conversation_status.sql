-- Track conversation lifecycle for widget sessions
ALTER TABLE conversations
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'closed')),
  ADD COLUMN IF NOT EXISTS resolved BOOLEAN,
  ADD COLUMN IF NOT EXISTS closed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_conversations_active_visitor
  ON conversations (chatbot_id, visitor_id, status)
  WHERE status = 'active';
