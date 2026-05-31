CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  chatbot_id UUID REFERENCES chatbots(id) ON DELETE SET NULL,
  client_workspace_id UUID REFERENCES client_workspaces(id) ON DELETE SET NULL,
  properties JSONB NOT NULL DEFAULT '{}',
  source TEXT NOT NULL DEFAULT 'dashboard',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS analytics_events_name_created_idx
  ON analytics_events (name, created_at DESC);

CREATE INDEX IF NOT EXISTS analytics_events_user_id_created_idx
  ON analytics_events (user_id, created_at DESC)
  WHERE user_id IS NOT NULL;

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
