import type { WidgetPosition } from "@/types/database";

export const DEFAULT_WIDGET_PRIMARY_COLOR = "#6366f1";
export const DEFAULT_WIDGET_AVATAR_TEXT = "Q";
export const DEFAULT_WIDGET_POSITION: WidgetPosition = "bottom-right";
export const DEFAULT_WIDGET_PANEL_BACKGROUND = "#ffffff";
export const DEFAULT_WIDGET_MESSAGES_BACKGROUND = "#fafafa";

export interface WidgetThemeFields {
  primary_color: string;
  avatar_text: string;
  logo_url: string | null;
  position: WidgetPosition;
  widget_user_bubble_color: string | null;
  widget_panel_background: string;
  widget_messages_background: string;
}

export const DEFAULT_WIDGET_THEME: WidgetThemeFields = {
  primary_color: DEFAULT_WIDGET_PRIMARY_COLOR,
  avatar_text: DEFAULT_WIDGET_AVATAR_TEXT,
  logo_url: null,
  position: DEFAULT_WIDGET_POSITION,
  widget_user_bubble_color: null,
  widget_panel_background: DEFAULT_WIDGET_PANEL_BACKGROUND,
  widget_messages_background: DEFAULT_WIDGET_MESSAGES_BACKGROUND,
};

export function resolveUserBubbleColor(
  primaryColor: string,
  userBubbleColor: string | null | undefined
): string {
  return userBubbleColor?.trim() || primaryColor;
}

export function applyDefaultWidgetTheme<
  T extends Partial<WidgetThemeFields> & Record<string, unknown>,
>(config: T): T & WidgetThemeFields {
  return {
    ...config,
    ...DEFAULT_WIDGET_THEME,
    welcome_message: config.welcome_message,
    placeholder_text: config.placeholder_text,
  };
}

export function publicWidgetThemeFromChatbot(chatbot: {
  primary_color?: string | null;
  avatar_text?: string | null;
  logo_url?: string | null;
  position?: WidgetPosition | null;
  widget_user_bubble_color?: string | null;
  widget_panel_background?: string | null;
  widget_messages_background?: string | null;
}) {
  const primary_color =
    chatbot.primary_color?.trim() || DEFAULT_WIDGET_PRIMARY_COLOR;
  const userBubble = chatbot.widget_user_bubble_color?.trim() || null;

  return {
    primary_color,
    avatar_text: chatbot.avatar_text?.trim() || DEFAULT_WIDGET_AVATAR_TEXT,
    logo_url: chatbot.logo_url ?? null,
    position: chatbot.position ?? DEFAULT_WIDGET_POSITION,
    user_bubble_color: resolveUserBubbleColor(primary_color, userBubble),
    panel_background:
      chatbot.widget_panel_background?.trim() ||
      DEFAULT_WIDGET_PANEL_BACKGROUND,
    messages_background:
      chatbot.widget_messages_background?.trim() ||
      DEFAULT_WIDGET_MESSAGES_BACKGROUND,
  };
}
