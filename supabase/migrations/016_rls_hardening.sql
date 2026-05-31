-- Prevent users from self-upgrading plan or changing Stripe customer id
CREATE OR REPLACE FUNCTION public.protect_profile_billing_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF NEW.plan IS DISTINCT FROM OLD.plan THEN
    RAISE EXCEPTION 'plan cannot be changed directly';
  END IF;

  IF NEW.stripe_customer_id IS DISTINCT FROM OLD.stripe_customer_id THEN
    RAISE EXCEPTION 'stripe_customer_id cannot be changed directly';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_billing ON profiles;
CREATE TRIGGER protect_profile_billing
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_billing_fields();

-- Licensees could read every chatbot cloned from the same template; owners already have full access
DROP POLICY IF EXISTS "Licensees read licensed chatbots" ON chatbots;

-- Knowledge and FAQ rows must belong to a chatbot owned by the current user
DROP POLICY IF EXISTS "Users manage own knowledge" ON chatbot_knowledge_items;
CREATE POLICY "Users manage knowledge for own chatbots"
  ON chatbot_knowledge_items
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM chatbots c
      WHERE c.id = chatbot_knowledge_items.chatbot_id
        AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM chatbots c
      WHERE c.id = chatbot_knowledge_items.chatbot_id
        AND c.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users manage own faqs" ON chatbot_faq_items;
CREATE POLICY "Users manage faqs for own chatbots"
  ON chatbot_faq_items
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM chatbots c
      WHERE c.id = chatbot_faq_items.chatbot_id
        AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM chatbots c
      WHERE c.id = chatbot_faq_items.chatbot_id
        AND c.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users manage unanswered" ON unanswered_questions;
CREATE POLICY "Users manage unanswered for own chatbots"
  ON unanswered_questions
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM chatbots c
      WHERE c.id = unanswered_questions.chatbot_id
        AND c.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM chatbots c
      WHERE c.id = unanswered_questions.chatbot_id
        AND c.user_id = auth.uid()
    )
  );
