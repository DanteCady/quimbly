ALTER TABLE chatbots
  ADD COLUMN IF NOT EXISTS website_knowledge_corpus TEXT,
  ADD COLUMN IF NOT EXISTS website_knowledge_synced_at TIMESTAMPTZ;
