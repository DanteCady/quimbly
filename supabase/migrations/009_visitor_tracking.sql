-- Digital user tracking (Pro+ growth feature)
ALTER TABLE chatbots
  ADD COLUMN IF NOT EXISTS visitor_tracking_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS visitor_tracking_config JSONB NOT NULL DEFAULT '{
    "capture_page_context": true,
    "identify_user_id": true,
    "identify_user_email": true,
    "identify_user_name": false,
    "custom_traits": [],
    "forward_to_data_layer": true,
    "track_widget_open": true,
    "track_messages": true,
    "track_leads": true
  }'::jsonb;
