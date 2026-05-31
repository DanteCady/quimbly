-- Pre-chat lead gate and lead metadata
ALTER TABLE chatbots
  ADD COLUMN IF NOT EXISTS pre_chat_gate_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS pre_chat_gate_title TEXT NOT NULL DEFAULT 'Before we chat',
  ADD COLUMN IF NOT EXISTS pre_chat_gate_description TEXT,
  ADD COLUMN IF NOT EXISTS pre_chat_gate_fields JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
