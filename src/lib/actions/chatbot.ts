"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getProfile } from "@/lib/supabase/server";
import { assertChatbotOwnership } from "@/lib/chatbot-ownership";
import { LiveBotLicenseRequiredError } from "@/lib/live-chatbot-licensing";
import { isDemoEmail } from "@/lib/demo-account";
import { canCreateChatbot, getLiveChatbotCapacityForUser } from "@/services/usage";
import { addLiveChatbotLicense } from "@/services/stripe";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { normalizePreChatFields } from "@/lib/pre-chat-form";
import type { VisitorTrackingConfig } from "@/lib/visitor-tracking";
import { normalizeVisitorTrackingConfig } from "@/lib/visitor-tracking";
import type { PostChatFeedbackConfig } from "@/lib/post-chat-feedback";
import { DEFAULT_POST_CHAT_FEEDBACK } from "@/lib/post-chat-feedback";
import { DEFAULT_WIDGET_THEME } from "@/lib/widget-theme";
import type {
  ChatbotGoal,
  BotTone,
  WidgetPosition,
  PreChatFormField,
} from "@/types/database";
import { TelemetryEvents } from "@/lib/telemetry/events";
import { trackEventFireAndForget } from "@/lib/telemetry/track";

const DEFAULTS = {
  name: "Untitled Chatbot",
  business_name: "My Business",
  goal: "support" as ChatbotGoal,
  welcome_message: "Hi! How can I help you today?",
  placeholder_text: "Type a message...",
  primary_color: "#6366f1",
  avatar_text: "Q",
  position: "bottom-right" as WidgetPosition,
  tone: "friendly" as BotTone,
  fallback_message: "I'm not sure about that. Let me connect you with someone who can help.",
  lead_capture_enabled: false,
  status: "draft" as const,
};

export async function createDraftChatbot(clientWorkspaceId?: string) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const limit = await canCreateChatbot(
    profile.id,
    planContextFromProfile(profile)
  );
  if (!limit.allowed) {
    redirect("/dashboard/chatbots?limit=reached");
  }

  const supabase = await createClient();

  if (clientWorkspaceId) {
    const { data: workspace } = await supabase
      .from("client_workspaces")
      .select("id")
      .eq("id", clientWorkspaceId)
      .eq("owner_user_id", profile.id)
      .single();
    if (!workspace) {
      throw new Error("Client workspace not found");
    }
  }

  const { data, error } = await supabase
    .from("chatbots")
    .insert({
      user_id: profile.id,
      ...DEFAULTS,
      client_workspace_id: clientWorkspaceId ?? null,
    })
    .select("id")
    .single();

  if (error || !data) throw new Error("Failed to create chatbot");

  trackEventFireAndForget({
    name: TelemetryEvents.chatbot_created,
    userId: profile.id,
    chatbotId: data.id,
    clientWorkspaceId: clientWorkspaceId,
    source: "dashboard",
    properties: { plan: profile.plan },
  });

  redirect(`/dashboard/chatbots/${data.id}/builder`);
}

export async function updateChatbotBasics(
  id: string,
  data: {
    name: string;
    business_name: string;
    website_url?: string;
    business_description?: string;
    goal: ChatbotGoal;
    client_workspace_id?: string | null;
  }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      name: data.name,
      business_name: data.business_name,
      website_url: data.website_url || null,
      business_description: data.business_description || null,
      goal: data.goal,
      client_workspace_id:
        data.client_workspace_id === undefined
          ? undefined
          : data.client_workspace_id || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function updateChatbotWidgetStyling(
  id: string,
  data: {
    welcome_message: string;
    placeholder_text: string;
    primary_color: string;
    avatar_text: string;
    position: WidgetPosition;
    widget_user_bubble_color?: string | null;
    widget_panel_background?: string;
    widget_messages_background?: string;
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  const stylingAllowed = plan.widgetCustomization;

  const update: Record<string, unknown> = {
    welcome_message: data.welcome_message,
    placeholder_text: data.placeholder_text,
    updated_at: new Date().toISOString(),
  };

  if (stylingAllowed) {
    update.primary_color = data.primary_color;
    update.avatar_text = data.avatar_text;
    update.position = data.position;
    update.widget_user_bubble_color = data.widget_user_bubble_color?.trim() || null;
    update.widget_panel_background =
      data.widget_panel_background?.trim() || DEFAULT_WIDGET_THEME.widget_panel_background;
    update.widget_messages_background =
      data.widget_messages_background?.trim() ||
      DEFAULT_WIDGET_THEME.widget_messages_background;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("chatbots").update(update).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function savePreChatGateSettings(
  id: string,
  data: {
    enabled: boolean;
    title: string;
    description: string;
    fields: PreChatFormField[];
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) throw new Error("Upgrade to Pro to use lead capture");

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      pre_chat_gate_enabled: data.enabled,
      pre_chat_gate_title: data.title || "Before we chat",
      pre_chat_gate_description: data.description || null,
      pre_chat_gate_fields: data.enabled
        ? normalizePreChatFields(data.fields)
        : [],
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGrowthPaths(id);
}

export async function saveInChatLeadCaptureSettings(
  id: string,
  data: {
    enabled: boolean;
    prompt: string;
    escalation_email: string;
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) throw new Error("Upgrade to Pro to use lead capture");

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      lead_capture_enabled: data.enabled,
      lead_capture_prompt: data.prompt || null,
      escalation_email: data.escalation_email || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGrowthPaths(id);
}

function revalidateGrowthPaths(chatbotId: string) {
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder/growth/pre-chat`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder/growth/in-chat`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder/growth/branding`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder/growth/tracking`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder/growth/feedback`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}`);
}

export async function saveVisitorTrackingSettings(
  id: string,
  data: {
    enabled: boolean;
    config: VisitorTrackingConfig;
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.visitorTracking) {
    throw new Error("Upgrade to Pro to use digital user tracking");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      visitor_tracking_enabled: data.enabled,
      visitor_tracking_config: normalizeVisitorTrackingConfig(data.config),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGrowthPaths(id);
}

export async function savePostChatFeedbackSettings(
  id: string,
  data: PostChatFeedbackConfig
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.conversationHistory) {
    throw new Error("Upgrade to Pro to use post-chat feedback");
  }

  if (data.enabled && !data.resolution_enabled && !data.rating_enabled) {
    throw new Error("Enable resolution prompt or star rating");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      post_chat_feedback_enabled: data.enabled,
      post_chat_resolution_enabled: data.resolution_enabled,
      post_chat_rating_enabled: data.rating_enabled,
      post_chat_resolution_prompt:
        data.resolution_prompt.trim() || DEFAULT_POST_CHAT_FEEDBACK.resolution_prompt,
      post_chat_rating_prompt:
        data.rating_prompt.trim() || DEFAULT_POST_CHAT_FEEDBACK.rating_prompt,
      post_chat_thank_you_message:
        data.thank_you_message.trim() || DEFAULT_POST_CHAT_FEEDBACK.thank_you_message,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGrowthPaths(id);
}

export async function saveLiveWebsiteSyncSettings(
  id: string,
  enabled: boolean
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.liveWebsiteSync) {
    throw new Error("Upgrade to Pro to enable live website sync");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      live_website_sync_enabled: enabled,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function updateChatbotAppearance(
  id: string,
  data: {
    welcome_message: string;
    placeholder_text: string;
    primary_color: string;
    avatar_text: string;
    position: WidgetPosition;
    lead_capture_enabled?: boolean;
    lead_capture_prompt?: string;
    pre_chat_gate_enabled?: boolean;
    pre_chat_gate_title?: string;
    pre_chat_gate_description?: string;
    pre_chat_gate_fields?: PreChatFormField[];
    escalation_email?: string;
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  const leadFeaturesEnabled = plan.leadCapture;

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      welcome_message: data.welcome_message,
      placeholder_text: data.placeholder_text,
      primary_color: data.primary_color,
      avatar_text: data.avatar_text,
      position: data.position,
      lead_capture_enabled:
        leadFeaturesEnabled && (data.lead_capture_enabled ?? false),
      lead_capture_prompt: data.lead_capture_prompt || null,
      pre_chat_gate_enabled:
        leadFeaturesEnabled && (data.pre_chat_gate_enabled ?? false),
      pre_chat_gate_title: data.pre_chat_gate_title ?? "Before we chat",
      pre_chat_gate_description: data.pre_chat_gate_description || null,
      pre_chat_gate_fields: leadFeaturesEnabled
        ? normalizePreChatFields(data.pre_chat_gate_fields ?? [])
        : [],
      escalation_email: data.escalation_email || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function updateChatbotBehavior(
  id: string,
  data: {
    tone: BotTone;
    fallback_message: string;
    active_hours_enabled: boolean;
    active_hours_timezone: string;
    active_hours_start: string;
    active_hours_end: string;
    active_hours_days: number[];
    outside_hours_message: string;
  }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      tone: data.tone,
      fallback_message: data.fallback_message,
      active_hours_enabled: data.active_hours_enabled,
      active_hours_timezone: data.active_hours_timezone,
      active_hours_start: data.active_hours_start,
      active_hours_end: data.active_hours_end,
      active_hours_days: data.active_hours_days,
      outside_hours_message: data.outside_hours_message,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

function normalizeAllowedDomains(domains: string[]): string[] {
  const normalized = domains
    .map((domain) =>
      domain
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, "")
        .replace(/\/.*$/, "")
        .replace(/^www\./, "")
    )
    .filter(Boolean);

  return [...new Set(normalized)];
}

export async function updateChatbotDomains(
  id: string,
  domains: string[]
): Promise<void> {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const supabase = await createClient();
  await assertChatbotOwnership(supabase, id, profile.id);

  const allowed_domains = normalizeAllowedDomains(domains);

  const { error } = await supabase
    .from("chatbots")
    .update({
      allowed_domains: allowed_domains.length ? allowed_domains : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function publishChatbot(
  id: string,
  options?: { purchaseLicense?: boolean }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const supabase = await createClient();
  await assertChatbotOwnership(supabase, id, profile.id);

  const { data: chatbot } = await supabase
    .from("chatbots")
    .select("status")
    .eq("id", id)
    .eq("user_id", profile.id)
    .single();

  if (!chatbot) throw new Error("Chatbot not found");
  if (chatbot.status === "live") return;

  const planContext = planContextFromProfile(profile);
  const capacity = await getLiveChatbotCapacityForUser(
    profile.id,
    planContext,
    false
  );

  if (!capacity.canPublishAnother) {
    if (options?.purchaseLicense && capacity.planHasLicensing) {
      if (!isDemoEmail(profile.email)) {
        await addLiveChatbotLicense(profile.id);
      }
    } else {
      throw new LiveBotLicenseRequiredError(capacity.licensePriceMonthly);
    }
  }

  const { error } = await supabase
    .from("chatbots")
    .update({ status: "live", updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);

  trackEventFireAndForget({
    name: TelemetryEvents.chatbot_published,
    userId: profile.id,
    chatbotId: id,
    source: "dashboard",
    properties: { plan: profile.plan },
  });

  revalidatePath(`/dashboard/chatbots/${id}`);
  revalidatePath("/dashboard/chatbots");
  revalidatePath("/dashboard/billing");
}

export async function unpublishChatbot(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({ status: "draft", updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}`);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}/embed`);
  revalidatePath("/dashboard/chatbots");
}

export async function addKnowledgeItem(
  chatbotId: string,
  title: string,
  content: string
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const supabase = await createClient();
  await assertChatbotOwnership(supabase, chatbotId, profile.id);

  const { data: lastItem } = await supabase
    .from("chatbot_knowledge_items")
    .select("sort_order")
    .eq("chatbot_id", chatbotId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const sort_order = (lastItem?.sort_order ?? -1) + 1;

  const { error } = await supabase.from("chatbot_knowledge_items").insert({
    chatbot_id: chatbotId,
    user_id: profile.id,
    title,
    content,
    source_type: "manual",
    sort_order,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
}

export async function reorderKnowledgeItems(
  chatbotId: string,
  orderedIds: string[]
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const supabase = await createClient();
  await assertChatbotOwnership(supabase, chatbotId, profile.id);

  const updates = orderedIds.map((id, sort_order) =>
    supabase
      .from("chatbot_knowledge_items")
      .update({
        sort_order,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("chatbot_id", chatbotId)
      .eq("user_id", profile.id)
  );

  const results = await Promise.all(updates);
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(failed.error.message);

  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
}

export async function deleteKnowledgeItem(id: string, chatbotId: string) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const supabase = await createClient();
  await assertChatbotOwnership(supabase, chatbotId, profile.id);
  const { error } = await supabase
    .from("chatbot_knowledge_items")
    .delete()
    .eq("id", id)
    .eq("chatbot_id", chatbotId);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
}

export async function completeOnboarding(data: {
  full_name: string;
  company_name?: string;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  await supabase
    .from("profiles")
    .update({
      full_name: data.full_name,
      company_name: data.company_name || null,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);

  redirect("/dashboard");
}
