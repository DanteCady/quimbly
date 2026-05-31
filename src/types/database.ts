import type { VisitorTrackingConfig } from "@/lib/visitor-tracking";
import type { TemplateStarterKnowledgeItem } from "@/lib/template-knowledge";

export type PlanId = "free" | "starter" | "pro" | "creator" | "agency";

export type ChatbotStatus = "draft" | "live";
export type ChatbotGoal =
  | "support"
  | "sales"
  | "lead_capture"
  | "faq"
  | "booking_help"
  | "other";
export type BotTone =
  | "friendly"
  | "professional"
  | "concise"
  | "helpful"
  | "sales_focused";
export type WidgetPosition = "bottom-right" | "bottom-left";
export type TemplateVisibility = "private" | "shareable" | "licensable";
export type LicenseStatus = "pending" | "active" | "canceled";
export type MessageRole = "user" | "assistant" | "system";
export type ConversationStatus = "active" | "closed";
export type PreChatFieldType = "text" | "email" | "phone" | "textarea";
export type PreChatFieldMapsTo = "name" | "email" | "phone" | "message" | null;

export interface PreChatFormField {
  id: string;
  label: string;
  type: PreChatFieldType;
  required: boolean;
  placeholder?: string;
  mapsTo: PreChatFieldMapsTo;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  company_name: string | null;
  plan: PlanId;
  stripe_customer_id: string | null;
  onboarding_completed: boolean;
  platform_tour_completed: boolean;
  onboarding_state: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Chatbot {
  id: string;
  user_id: string;
  source_template_id: string | null;
  client_workspace_id: string | null;
  name: string;
  business_name: string;
  website_url: string | null;
  business_description: string | null;
  website_knowledge_corpus: string | null;
  website_knowledge_synced_at: string | null;
  live_website_sync_enabled: boolean;
  goal: ChatbotGoal;
  welcome_message: string;
  placeholder_text: string;
  primary_color: string;
  avatar_text: string;
  logo_url: string | null;
  position: WidgetPosition;
  widget_user_bubble_color: string | null;
  widget_panel_background: string;
  widget_messages_background: string;
  tone: BotTone;
  fallback_message: string;
  lead_capture_enabled: boolean;
  lead_capture_prompt: string | null;
  pre_chat_gate_enabled: boolean;
  pre_chat_gate_title: string;
  pre_chat_gate_description: string | null;
  pre_chat_gate_fields: PreChatFormField[];
  escalation_email: string | null;
  status: ChatbotStatus;
  is_template_based: boolean;
  allowed_domains: string[] | null;
  active_hours_enabled: boolean;
  active_hours_timezone: string;
  active_hours_start: string;
  active_hours_end: string;
  active_hours_days: number[];
  outside_hours_message: string;
  visitor_tracking_enabled: boolean;
  visitor_tracking_config: VisitorTrackingConfig;
  post_chat_feedback_enabled: boolean;
  post_chat_resolution_enabled: boolean;
  post_chat_rating_enabled: boolean;
  post_chat_resolution_prompt: string;
  post_chat_rating_prompt: string;
  post_chat_thank_you_message: string;
  created_at: string;
  updated_at: string;
}

export interface ChatbotKnowledgeItem {
  id: string;
  chatbot_id: string;
  user_id: string;
  title: string;
  content: string;
  source_type: "manual" | "website" | "import";
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ChatbotFaqItem {
  id: string;
  chatbot_id: string;
  user_id: string;
  question: string;
  answer: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  chatbot_id: string;
  user_id: string;
  visitor_id: string;
  source: "widget" | "preview" | "demo";
  status: ConversationStatus;
  resolved: boolean | null;
  rating: number | null;
  closed_at: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  chatbot_id: string;
  role: MessageRole;
  content: string;
  token_count: number | null;
  is_fallback: boolean;
  created_at: string;
}

export interface Lead {
  id: string;
  chatbot_id: string;
  user_id: string;
  conversation_id: string | null;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  source: string;
  status: string;
  notes: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

import type { TemplateBlock } from "@/lib/template-builder";

export interface BotTemplate {
  id: string;
  owner_user_id: string;
  name: string;
  description: string | null;
  niche: string | null;
  status: "draft" | "published";
  visibility: TemplateVisibility;
  base_prompt: string | null;
  default_welcome_message: string;
  default_placeholder_text: string;
  default_tone: BotTone;
  default_fallback_message: string;
  default_primary_color: string;
  default_goal: ChatbotGoal;
  starter_knowledge: TemplateStarterKnowledgeItem[];
  feature_pre_chat_gate: boolean;
  feature_lead_capture: boolean;
  licensing_enabled: boolean;
  price_monthly: number | null;
  builder_layout: TemplateBlock[];
  created_at: string;
  updated_at: string;
}

export interface BotTemplateLicense {
  id: string;
  template_id: string;
  owner_user_id: string;
  licensee_user_id: string | null;
  client_workspace_id: string | null;
  status: LicenseStatus;
  license_type: string;
  monthly_price: number | null;
  stripe_subscription_id: string | null;
  invitation_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientWorkspace {
  id: string;
  owner_user_id: string;
  client_name: string;
  client_email: string;
  company_name: string | null;
  status: "active" | "inactive";
  monthly_retainer: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface UnansweredQuestion {
  id: string;
  chatbot_id: string;
  user_id: string;
  conversation_id: string | null;
  question: string;
  resolved: boolean;
  faq_item_id: string | null;
  created_at: string;
}
