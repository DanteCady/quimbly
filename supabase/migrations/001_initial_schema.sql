-- Quimbly production schema with RLS

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  company_name TEXT,
  plan TEXT NOT NULL DEFAULT 'starter' CHECK (plan IN ('starter', 'pro', 'creator', 'agency')),
  stripe_customer_id TEXT,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'inactive',
  plan TEXT NOT NULL DEFAULT 'starter',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Client workspaces
CREATE TABLE IF NOT EXISTS client_workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  company_name TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bot templates
CREATE TABLE IF NOT EXISTS bot_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  niche TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'shareable', 'licensable')),
  base_prompt TEXT,
  default_welcome_message TEXT NOT NULL DEFAULT 'Hi! How can I help you today?',
  default_placeholder_text TEXT NOT NULL DEFAULT 'Ask a question...',
  default_tone TEXT NOT NULL DEFAULT 'friendly',
  default_fallback_message TEXT NOT NULL DEFAULT 'I''m not sure about that. Would you like to leave your contact info?',
  default_primary_color TEXT NOT NULL DEFAULT '#6366f1',
  licensing_enabled BOOLEAN NOT NULL DEFAULT false,
  price_monthly NUMERIC(10,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bot_template_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID NOT NULL REFERENCES bot_templates(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL DEFAULT '{}',
  changelog TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(template_id, version_number)
);

CREATE TABLE IF NOT EXISTS bot_template_licenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID NOT NULL REFERENCES bot_templates(id) ON DELETE CASCADE,
  owner_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  licensee_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  client_workspace_id UUID REFERENCES client_workspaces(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'canceled')),
  license_type TEXT NOT NULL DEFAULT 'monthly',
  monthly_price NUMERIC(10,2),
  stripe_subscription_id TEXT,
  invitation_token TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Chatbots
CREATE TABLE IF NOT EXISTS chatbots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  source_template_id UUID REFERENCES bot_templates(id) ON DELETE SET NULL,
  client_workspace_id UUID REFERENCES client_workspaces(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  business_name TEXT NOT NULL,
  website_url TEXT,
  business_description TEXT,
  goal TEXT NOT NULL DEFAULT 'support',
  welcome_message TEXT NOT NULL DEFAULT 'Hi! How can I help you today?',
  placeholder_text TEXT NOT NULL DEFAULT 'Ask a question...',
  primary_color TEXT NOT NULL DEFAULT '#6366f1',
  avatar_text TEXT NOT NULL DEFAULT 'Q',
  position TEXT NOT NULL DEFAULT 'bottom-right',
  tone TEXT NOT NULL DEFAULT 'friendly',
  fallback_message TEXT NOT NULL DEFAULT 'I''m not sure about that. Would you like to leave your contact info?',
  lead_capture_enabled BOOLEAN NOT NULL DEFAULT false,
  lead_capture_prompt TEXT,
  escalation_email TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'live')),
  is_template_based BOOLEAN NOT NULL DEFAULT false,
  allowed_domains TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chatbot_knowledge_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chatbot_id UUID NOT NULL REFERENCES chatbots(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'manual' CHECK (source_type IN ('manual', 'website', 'import')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chatbot_faq_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chatbot_id UUID NOT NULL REFERENCES chatbots(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chatbot_id UUID NOT NULL REFERENCES chatbots(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  visitor_id TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'widget' CHECK (source IN ('widget', 'preview', 'demo')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  chatbot_id UUID NOT NULL REFERENCES chatbots(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  token_count INTEGER,
  is_fallback BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chatbot_id UUID NOT NULL REFERENCES chatbots(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT,
  source TEXT NOT NULL DEFAULT 'widget',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS usage_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  chatbot_id UUID REFERENCES chatbots(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS unanswered_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chatbot_id UUID NOT NULL REFERENCES chatbots(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  resolved BOOLEAN NOT NULL DEFAULT false,
  faq_item_id UUID REFERENCES chatbot_faq_items(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_chatbots_user_id ON chatbots(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_chatbot_id ON conversations(chatbot_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_user_id ON usage_events(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_events_created_at ON usage_events(created_at);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER chatbots_updated_at BEFORE UPDATE ON chatbots
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER bot_templates_updated_at BEFORE UPDATE ON bot_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Profile creation on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  INSERT INTO subscriptions (user_id, plan, status)
  VALUES (NEW.id, 'starter', 'active');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot_template_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot_template_licenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbots ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_knowledge_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_faq_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE unanswered_questions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Subscriptions policies
CREATE POLICY "Users read own subscription" ON subscriptions FOR SELECT USING (auth.uid() = user_id);

-- Client workspaces
CREATE POLICY "Owners manage workspaces" ON client_workspaces FOR ALL USING (auth.uid() = owner_user_id);

-- Bot templates
CREATE POLICY "Owners manage templates" ON bot_templates FOR ALL USING (auth.uid() = owner_user_id);
CREATE POLICY "Licensees read licensed templates" ON bot_templates FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM bot_template_licenses btl
    WHERE btl.template_id = bot_templates.id
    AND btl.licensee_user_id = auth.uid()
    AND btl.status = 'active'
  )
);

CREATE POLICY "Owners manage template versions" ON bot_template_versions FOR ALL USING (
  EXISTS (SELECT 1 FROM bot_templates bt WHERE bt.id = template_id AND bt.owner_user_id = auth.uid())
);

CREATE POLICY "Owners manage licenses" ON bot_template_licenses FOR ALL USING (auth.uid() = owner_user_id);
CREATE POLICY "Licensees read own licenses" ON bot_template_licenses FOR SELECT USING (auth.uid() = licensee_user_id);

-- Chatbots
CREATE POLICY "Users manage own chatbots" ON chatbots FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Licensees read licensed chatbots" ON chatbots FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM bot_template_licenses btl
    JOIN bot_templates bt ON bt.id = btl.template_id
    WHERE bt.id = chatbots.source_template_id
    AND btl.licensee_user_id = auth.uid()
    AND btl.status = 'active'
  )
);

-- Knowledge & FAQ
CREATE POLICY "Users manage own knowledge" ON chatbot_knowledge_items FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users manage own faqs" ON chatbot_faq_items FOR ALL USING (auth.uid() = user_id);

-- Conversations & messages
CREATE POLICY "Users read own conversations" ON conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users read own messages" ON messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM conversations c WHERE c.id = conversation_id AND c.user_id = auth.uid())
);

-- Leads
CREATE POLICY "Users read own leads" ON leads FOR SELECT USING (auth.uid() = user_id);

-- Usage events
CREATE POLICY "Users read own usage" ON usage_events FOR SELECT USING (auth.uid() = user_id);

-- Unanswered questions
CREATE POLICY "Users manage unanswered" ON unanswered_questions FOR ALL USING (auth.uid() = user_id);

-- Storage bucket placeholder
INSERT INTO storage.buckets (id, name, public) VALUES ('chatbot-assets', 'chatbot-assets', false)
ON CONFLICT (id) DO NOTHING;
