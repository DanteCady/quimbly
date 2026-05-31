-- Chatbot widget logo (public URL stored on chatbots.logo_url; file in chatbot-assets bucket)
ALTER TABLE chatbots
  ADD COLUMN IF NOT EXISTS logo_url TEXT;

UPDATE storage.buckets
SET public = true
WHERE id = 'chatbot-assets';

CREATE POLICY "Chatbot assets are publicly readable"
ON storage.objects FOR SELECT
USING (bucket_id = 'chatbot-assets');

CREATE POLICY "Users upload chatbot assets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'chatbot-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users update own chatbot assets"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'chatbot-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Users delete own chatbot assets"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'chatbot-assets'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
