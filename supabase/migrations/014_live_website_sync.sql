ALTER TABLE chatbots
  ADD COLUMN IF NOT EXISTS live_website_sync_enabled BOOLEAN NOT NULL DEFAULT false;
