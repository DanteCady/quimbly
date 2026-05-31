-- Better Auth stores users in public."user", not auth.users.
-- Drop the legacy Supabase Auth FK so profile rows can be created on signup.

ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- Supabase Auth trigger is unused after Better Auth migration.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
