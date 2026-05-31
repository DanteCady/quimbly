ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users update own leads"
  ON leads FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own leads"
  ON leads FOR DELETE
  USING (auth.uid() = user_id);
