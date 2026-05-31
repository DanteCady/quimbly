ALTER TABLE chatbots
  ADD COLUMN IF NOT EXISTS widget_user_bubble_color TEXT,
  ADD COLUMN IF NOT EXISTS widget_panel_background TEXT NOT NULL DEFAULT '#ffffff',
  ADD COLUMN IF NOT EXISTS widget_messages_background TEXT NOT NULL DEFAULT '#fafafa';
