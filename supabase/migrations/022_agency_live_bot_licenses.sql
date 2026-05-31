ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS live_chatbot_licenses INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS stripe_live_bot_item_id TEXT;
