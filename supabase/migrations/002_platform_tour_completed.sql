-- Track whether the user has seen the post-signup dashboard tour
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS platform_tour_completed BOOLEAN NOT NULL DEFAULT false;
