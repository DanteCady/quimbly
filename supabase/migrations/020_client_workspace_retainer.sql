ALTER TABLE client_workspaces
  ADD COLUMN IF NOT EXISTS monthly_retainer NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS notes TEXT;
