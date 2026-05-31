-- Persist multi-step signup funnel progress on profiles.

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS onboarding_state JSONB NOT NULL DEFAULT '{}'::jsonb;
