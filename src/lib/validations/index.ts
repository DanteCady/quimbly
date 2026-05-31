import { z } from "zod";

export const chatRequestSchema = z.object({
  chatbotId: z.string().uuid(),
  message: z.string().min(1).max(4000),
  visitorId: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  mode: z.enum(["preview", "widget", "demo"]).default("widget"),
  conversationId: z.string().uuid().nullish(),
});

export const leadRequestSchema = z.object({
  chatbotId: z.string().uuid(),
  name: z.string().min(1).max(200).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(50).optional(),
  message: z.string().max(2000).optional(),
  conversationId: z.string().uuid().nullish(),
  visitorId: z.string().max(100).optional(),
  source: z.enum(["widget", "pre_chat_gate"]).optional(),
  fields: z.record(z.string(), z.string()).optional(),
  metadata: z.record(z.string(), z.string()).optional(),
});

export const leadStatusSchema = z.enum([
  "new",
  "contacted",
  "qualified",
  "won",
  "lost",
]);

export const leadUpdateSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  phone: z.string().max(50).nullable().optional(),
  message: z.string().max(2000).nullable().optional(),
});

export const leadAgencyUpdateSchema = z
  .object({
    status: leadStatusSchema.optional(),
    notes: z.string().max(5000).nullable().optional(),
  })
  .refine((value) => value.status !== undefined || value.notes !== undefined, {
    message: "Provide status or notes to update",
  });

export const preChatFormFieldSchema = z.object({
  id: z.string().min(1).max(100),
  label: z.string().min(1).max(100),
  type: z.enum(["text", "email", "phone", "textarea"]),
  required: z.boolean(),
  placeholder: z.string().max(200).optional(),
  mapsTo: z.enum(["name", "email", "phone", "message"]).nullable(),
});

export const chatbotBasicsSchema = z.object({
  name: z.string().min(1).max(100),
  business_name: z.string().min(1).max(200),
  website_url: z.string().url().optional().or(z.literal("")),
  business_description: z.string().max(5000).optional(),
  goal: z.enum([
    "support",
    "sales",
    "lead_capture",
    "faq",
    "booking_help",
    "other",
  ]),
});

export const chatbotAppearanceSchema = z.object({
  welcome_message: z.string().min(1).max(500),
  placeholder_text: z.string().min(1).max(200),
  primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  avatar_text: z.string().min(1).max(3),
  position: z.enum(["bottom-right", "bottom-left"]),
  widget_user_bubble_color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .nullable()
    .optional(),
  widget_panel_background: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
  widget_messages_background: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional(),
});

export const chatbotBehaviorSchema = z.object({
  tone: z.enum([
    "friendly",
    "professional",
    "concise",
    "helpful",
    "sales_focused",
  ]),
  fallback_message: z.string().min(1).max(500),
  active_hours_enabled: z.boolean(),
  active_hours_timezone: z.string().min(1).max(100),
  active_hours_start: z.string().regex(/^\d{2}:\d{2}$/),
  active_hours_end: z.string().regex(/^\d{2}:\d{2}$/),
  active_hours_days: z.array(z.number().int().min(0).max(6)).min(1).max(7),
  outside_hours_message: z.string().min(1).max(500),
  lead_capture_enabled: z.boolean(),
  lead_capture_prompt: z.string().max(500).optional(),
  pre_chat_gate_enabled: z.boolean(),
  pre_chat_gate_title: z.string().min(1).max(200),
  pre_chat_gate_description: z.string().max(500).optional(),
  pre_chat_gate_fields: z.array(preChatFormFieldSchema),
  escalation_email: z.string().email().optional().or(z.literal("")),
});

export const faqItemSchema = z.object({
  question: z.string().min(1).max(500),
  answer: z.string().min(1).max(5000),
});

export const knowledgeItemSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(10000),
});

export const websiteKnowledgeImportSchema = z.object({
  websiteUrl: z.string().url().max(2000),
  scope: z.enum(["all", "knowledge", "description"]).default("all"),
});

export const websiteStyleImportSchema = z.object({
  websiteUrl: z.string().url().max(2000),
});

export const aiChatbotSetupSchema = z.object({
  websiteUrl: z.string().url().max(2000),
});

export const closeConversationSchema = z.object({
  chatbotId: z.string().uuid(),
  visitorId: z.string().min(1).max(200),
  resolved: z.boolean().nullable(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
});

export const templateSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(2000).optional(),
  niche: z.string().max(100).optional(),
  visibility: z.enum(["private", "shareable", "licensable"]),
  base_prompt: z.string().max(5000).optional(),
  default_welcome_message: z.string().min(1).max(500),
  default_placeholder_text: z.string().min(1).max(200),
  default_tone: z.enum([
    "friendly",
    "professional",
    "concise",
    "helpful",
    "sales_focused",
  ]),
  default_goal: z.enum([
    "support",
    "sales",
    "lead_capture",
    "faq",
    "booking_help",
    "other",
  ]),
  default_fallback_message: z.string().min(1).max(500),
  default_primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  feature_pre_chat_gate: z.boolean(),
  feature_lead_capture: z.boolean(),
  starter_knowledge: z
    .array(
      z.object({
        id: z.string().min(1).max(100),
        title: z.string().min(1).max(200),
        content: z.string().min(1).max(8000),
      })
    )
    .max(50),
  licensing_enabled: z.boolean(),
  price_monthly: z.number().min(0).optional(),
  status: z.enum(["draft", "published"]).optional(),
});

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const checkoutSchema = z.object({
  plan: z.enum(["starter", "pro", "creator", "agency"]),
  interval: z.enum(["monthly", "yearly"]).optional(),
});

export const chatbotUpdateSchema = chatbotBasicsSchema
  .partial()
  .merge(chatbotAppearanceSchema.partial())
  .merge(chatbotBehaviorSchema.partial())
  .extend({
    status: z.enum(["draft", "live"]).optional(),
    allowed_domains: z.array(z.string().min(1)).optional(),
  });

export const licenseRequestSchema = z.object({
  clientEmail: z.string().email().optional(),
  clientWorkspaceId: z.string().uuid().optional(),
  monthlyPrice: z.number().min(0).optional(),
});
