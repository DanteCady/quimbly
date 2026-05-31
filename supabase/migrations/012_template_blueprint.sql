ALTER TABLE bot_templates
  ADD COLUMN IF NOT EXISTS default_goal TEXT NOT NULL DEFAULT 'support',
  ADD COLUMN IF NOT EXISTS starter_knowledge JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS feature_pre_chat_gate BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS feature_lead_capture BOOLEAN NOT NULL DEFAULT true;
