export interface VisitorTrackingTrait {
  key: string;
  attribute: string;
}

export interface VisitorTrackingConfig {
  capture_page_context: boolean;
  identify_user_id: boolean;
  identify_user_email: boolean;
  identify_user_name: boolean;
  custom_traits: VisitorTrackingTrait[];
  forward_to_data_layer: boolean;
  track_widget_open: boolean;
  track_messages: boolean;
  track_leads: boolean;
  proactive_enabled: boolean;
  proactive_delay_seconds: number;
  proactive_message: string;
  proactive_once_per_session: boolean;
  track_proactive_prompt: boolean;
}

export const DEFAULT_PROACTIVE_MESSAGE =
  "Hey! Let me know if you have any questions.";

export const DEFAULT_VISITOR_TRACKING_CONFIG: VisitorTrackingConfig = {
  capture_page_context: true,
  identify_user_id: true,
  identify_user_email: true,
  identify_user_name: false,
  custom_traits: [],
  forward_to_data_layer: true,
  track_widget_open: true,
  track_messages: true,
  track_leads: true,
  proactive_enabled: false,
  proactive_delay_seconds: 45,
  proactive_message: DEFAULT_PROACTIVE_MESSAGE,
  proactive_once_per_session: true,
  track_proactive_prompt: true,
};

function clampProactiveDelay(value: unknown): number {
  const seconds = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(seconds)) return DEFAULT_VISITOR_TRACKING_CONFIG.proactive_delay_seconds;
  return Math.min(600, Math.max(5, Math.round(seconds)));
}

export function normalizeVisitorTrackingConfig(
  value: unknown
): VisitorTrackingConfig {
  if (!value || typeof value !== "object") {
    return { ...DEFAULT_VISITOR_TRACKING_CONFIG };
  }

  const raw = value as Partial<VisitorTrackingConfig>;
  const customTraits = Array.isArray(raw.custom_traits)
    ? raw.custom_traits
        .filter(
          (trait): trait is VisitorTrackingTrait =>
            !!trait &&
            typeof trait === "object" &&
            typeof trait.key === "string" &&
            typeof trait.attribute === "string" &&
            trait.key.trim().length > 0 &&
            trait.attribute.trim().length > 0
        )
        .map((trait) => ({
          key: trait.key.trim(),
          attribute: trait.attribute.trim(),
        }))
    : [];

  return {
    capture_page_context:
      raw.capture_page_context ??
      DEFAULT_VISITOR_TRACKING_CONFIG.capture_page_context,
    identify_user_id:
      raw.identify_user_id ?? DEFAULT_VISITOR_TRACKING_CONFIG.identify_user_id,
    identify_user_email:
      raw.identify_user_email ??
      DEFAULT_VISITOR_TRACKING_CONFIG.identify_user_email,
    identify_user_name:
      raw.identify_user_name ??
      DEFAULT_VISITOR_TRACKING_CONFIG.identify_user_name,
    custom_traits: customTraits,
    forward_to_data_layer:
      raw.forward_to_data_layer ??
      DEFAULT_VISITOR_TRACKING_CONFIG.forward_to_data_layer,
    track_widget_open:
      raw.track_widget_open ?? DEFAULT_VISITOR_TRACKING_CONFIG.track_widget_open,
    track_messages:
      raw.track_messages ?? DEFAULT_VISITOR_TRACKING_CONFIG.track_messages,
    track_leads:
      raw.track_leads ?? DEFAULT_VISITOR_TRACKING_CONFIG.track_leads,
    proactive_enabled:
      raw.proactive_enabled ?? DEFAULT_VISITOR_TRACKING_CONFIG.proactive_enabled,
    proactive_delay_seconds: clampProactiveDelay(raw.proactive_delay_seconds),
    proactive_message:
      typeof raw.proactive_message === "string" &&
      raw.proactive_message.trim().length > 0
        ? raw.proactive_message.trim().slice(0, 200)
        : DEFAULT_PROACTIVE_MESSAGE,
    proactive_once_per_session:
      raw.proactive_once_per_session ??
      DEFAULT_VISITOR_TRACKING_CONFIG.proactive_once_per_session,
    track_proactive_prompt:
      raw.track_proactive_prompt ??
      DEFAULT_VISITOR_TRACKING_CONFIG.track_proactive_prompt,
  };
}

export function publicVisitorTrackingConfig(
  enabled: boolean,
  config: VisitorTrackingConfig
) {
  if (!enabled) return null;

  return {
    enabled: true,
    ...config,
  };
}
