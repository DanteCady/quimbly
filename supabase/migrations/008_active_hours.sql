-- Active hours: limit when the published widget accepts live chat
ALTER TABLE chatbots
  ADD COLUMN IF NOT EXISTS active_hours_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS active_hours_timezone TEXT NOT NULL DEFAULT 'America/New_York',
  ADD COLUMN IF NOT EXISTS active_hours_start TEXT NOT NULL DEFAULT '09:00',
  ADD COLUMN IF NOT EXISTS active_hours_end TEXT NOT NULL DEFAULT '17:00',
  ADD COLUMN IF NOT EXISTS active_hours_days JSONB NOT NULL DEFAULT '[1, 2, 3, 4, 5]'::jsonb,
  ADD COLUMN IF NOT EXISTS outside_hours_message TEXT NOT NULL DEFAULT 'We''re away right now. Please check back during our business hours.';
