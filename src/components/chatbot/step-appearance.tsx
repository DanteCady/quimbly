"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Chatbot, WidgetPosition } from "@/types/database";
import { updateChatbotWidgetStyling } from "@/lib/actions/chatbot";
import { ChatbotLogoUpload } from "@/components/chatbot/chatbot-logo-upload";
import { WebsiteStyleCapture } from "@/components/chatbot/website-style-capture";
import type { AppliedWebsiteStyle } from "@/components/chatbot/website-style-capture";
import { SubscriptionFeaturesPanel } from "@/components/chatbot/subscription-features-panel";
import {
  DEFAULT_WIDGET_AVATAR_TEXT,
  DEFAULT_WIDGET_MESSAGES_BACKGROUND,
  DEFAULT_WIDGET_PANEL_BACKGROUND,
  DEFAULT_WIDGET_PRIMARY_COLOR,
  resolveUserBubbleColor,
} from "@/lib/widget-theme";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { normalizePostChatFeedback, postChatFeedbackActive } from "@/lib/post-chat-feedback";
import { ChatPreview } from "@/components/chatbot/chat-preview";
import { toast } from "sonner";

interface StepAppearanceProps {
  chatbot: Chatbot;
  chatbotId: string;
  widgetCustomizationAllowed: boolean;
  leadCaptureAllowed: boolean;
  postChatFeedbackAllowed: boolean;
  removeBrandingAllowed: boolean;
  visitorTrackingAllowed: boolean;
}

function UpgradeBadge() {
  return (
    <Link href="/dashboard/billing">
      <Badge
        variant="secondary"
        className="cursor-pointer border-primary/20 bg-primary/10 font-normal text-primary hover:bg-primary/15"
      >
        Upgrade to Pro
      </Badge>
    </Link>
  );
}

export function StepAppearance({
  chatbot,
  chatbotId,
  widgetCustomizationAllowed,
  leadCaptureAllowed,
  postChatFeedbackAllowed,
  removeBrandingAllowed,
  visitorTrackingAllowed,
}: StepAppearanceProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [logoUrl, setLogoUrl] = useState<string | null>(chatbot.logo_url);
  const [form, setForm] = useState({
    welcome_message: chatbot.welcome_message,
    placeholder_text: chatbot.placeholder_text,
    primary_color: chatbot.primary_color,
    avatar_text: chatbot.avatar_text,
    position: chatbot.position,
    widget_user_bubble_color: chatbot.widget_user_bubble_color ?? "",
    widget_panel_background:
      chatbot.widget_panel_background ?? DEFAULT_WIDGET_PANEL_BACKGROUND,
    widget_messages_background:
      chatbot.widget_messages_background ?? DEFAULT_WIDGET_MESSAGES_BACKGROUND,
  });

  function patchForm(patch: Partial<typeof form>) {
    setForm((current) => ({ ...current, ...patch }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await updateChatbotWidgetStyling(chatbotId, {
          welcome_message: form.welcome_message,
          placeholder_text: form.placeholder_text,
          primary_color: form.primary_color,
          avatar_text: form.avatar_text,
          position: form.position,
          widget_user_bubble_color: form.widget_user_bubble_color || null,
          widget_panel_background: form.widget_panel_background,
          widget_messages_background: form.widget_messages_background,
        });
        toast.success("Appearance saved");
        router.push(`/dashboard/chatbots/${chatbotId}/builder?step=4`);
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  const previewPrimary = widgetCustomizationAllowed
    ? form.primary_color
    : DEFAULT_WIDGET_PRIMARY_COLOR;
  const previewAvatar = widgetCustomizationAllowed
    ? form.avatar_text
    : DEFAULT_WIDGET_AVATAR_TEXT;
  const previewLogo = widgetCustomizationAllowed ? logoUrl : null;
  const previewUserBubble = widgetCustomizationAllowed
    ? resolveUserBubbleColor(
        form.primary_color,
        form.widget_user_bubble_color || null
      )
    : DEFAULT_WIDGET_PRIMARY_COLOR;
  const previewPanelBg = widgetCustomizationAllowed
    ? form.widget_panel_background
    : DEFAULT_WIDGET_PANEL_BACKGROUND;
  const previewMessagesBg = widgetCustomizationAllowed
    ? form.widget_messages_background
    : DEFAULT_WIDGET_MESSAGES_BACKGROUND;

  const previewBot = {
    ...chatbot,
    welcome_message: form.welcome_message,
    placeholder_text: form.placeholder_text,
    primary_color: previewPrimary,
    avatar_text: previewAvatar,
    logo_url: previewLogo,
    user_bubble_color: previewUserBubble,
    panel_background: previewPanelBg,
    messages_background: previewMessagesBg,
  };

  const stylingLocked = !widgetCustomizationAllowed;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold">Widget copy</h3>
            <p className="text-sm text-muted-foreground">
              Welcome text and input placeholder shown to visitors.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="welcome_message">Welcome message</Label>
            <Input
              id="welcome_message"
              value={form.welcome_message}
              onChange={(e) =>
                patchForm({ welcome_message: e.target.value })
              }
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="placeholder_text">Input placeholder</Label>
            <Input
              id="placeholder_text"
              value={form.placeholder_text}
              onChange={(e) =>
                patchForm({ placeholder_text: e.target.value })
              }
              required
            />
          </div>
        </div>

        <div className="space-y-4 rounded-xl border p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Bubble & form styling</h3>
              <p className="text-sm text-muted-foreground">
                Colors, logo, placement, and panel backgrounds for your embed.
              </p>
            </div>
            {stylingLocked ? <UpgradeBadge /> : null}
          </div>

          {!stylingLocked ? (
            <WebsiteStyleCapture
              chatbotId={chatbotId}
              websiteUrl={chatbot.website_url}
              disabled={pending}
              onApplied={(style: AppliedWebsiteStyle) => {
                patchForm({
                  primary_color: style.primary_color,
                  avatar_text: style.avatar_text,
                  widget_user_bubble_color: style.widget_user_bubble_color ?? "",
                  widget_panel_background: style.widget_panel_background,
                  widget_messages_background: style.widget_messages_background,
                });
                setLogoUrl(style.logo_url);
              }}
            />
          ) : null}

          <div
            className={
              stylingLocked
                ? "pointer-events-none space-y-4 opacity-60"
                : "space-y-4"
            }
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="primary_color">Primary color</Label>
                <div className="flex gap-2">
                  <Input
                    id="primary_color"
                    type="color"
                    className="h-9 w-14 p-1"
                    value={form.primary_color}
                    onChange={(e) =>
                      patchForm({ primary_color: e.target.value })
                    }
                    disabled={stylingLocked}
                  />
                  <Input
                    value={form.primary_color}
                    onChange={(e) =>
                      patchForm({ primary_color: e.target.value })
                    }
                    disabled={stylingLocked}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="avatar_text">Avatar text</Label>
                <Input
                  id="avatar_text"
                  maxLength={3}
                  value={form.avatar_text}
                  onChange={(e) => patchForm({ avatar_text: e.target.value })}
                  required={!stylingLocked}
                  disabled={stylingLocked}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="widget_user_bubble_color">User message color</Label>
                <div className="flex gap-2">
                  <Input
                    id="widget_user_bubble_color"
                    type="color"
                    className="h-9 w-14 p-1"
                    value={
                      form.widget_user_bubble_color || form.primary_color
                    }
                    onChange={(e) =>
                      patchForm({ widget_user_bubble_color: e.target.value })
                    }
                    disabled={stylingLocked}
                  />
                  <Input
                    value={form.widget_user_bubble_color}
                    placeholder="Same as primary"
                    onChange={(e) =>
                      patchForm({ widget_user_bubble_color: e.target.value })
                    }
                    disabled={stylingLocked}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="widget_panel_background">Panel background</Label>
                <div className="flex gap-2">
                  <Input
                    id="widget_panel_background"
                    type="color"
                    className="h-9 w-14 p-1"
                    value={form.widget_panel_background}
                    onChange={(e) =>
                      patchForm({ widget_panel_background: e.target.value })
                    }
                    disabled={stylingLocked}
                  />
                  <Input
                    value={form.widget_panel_background}
                    onChange={(e) =>
                      patchForm({ widget_panel_background: e.target.value })
                    }
                    disabled={stylingLocked}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="widget_messages_background">
                Messages area background
              </Label>
              <div className="flex gap-2">
                <Input
                  id="widget_messages_background"
                  type="color"
                  className="h-9 w-14 p-1"
                  value={form.widget_messages_background}
                  onChange={(e) =>
                    patchForm({ widget_messages_background: e.target.value })
                  }
                  disabled={stylingLocked}
                />
                <Input
                  value={form.widget_messages_background}
                  onChange={(e) =>
                    patchForm({ widget_messages_background: e.target.value })
                  }
                  disabled={stylingLocked}
                />
              </div>
            </div>

            <ChatbotLogoUpload
              chatbotId={chatbotId}
              logoUrl={logoUrl}
              primaryColor={form.primary_color}
              avatarText={form.avatar_text}
              onLogoChange={setLogoUrl}
              disabled={stylingLocked}
            />

            <div className="space-y-2">
              <Label>Widget position</Label>
              <Select
                value={form.position}
                onValueChange={(v) =>
                  patchForm({ position: v as WidgetPosition })
                }
                disabled={stylingLocked}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-right">Bottom right</SelectItem>
                  <SelectItem value="bottom-left">Bottom left</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {stylingLocked ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Free and Starter plans use the default Quimbly widget look on
                your site. Upgrade to Pro to match your brand colors, upload a
                logo, and customize the chat panel.
              </p>
              <Button asChild size="sm" variant="outline" className="pointer-events-auto">
                <Link href="/dashboard/billing">Compare plans</Link>
              </Button>
            </div>
          ) : null}
        </div>

        <SubscriptionFeaturesPanel
          chatbotId={chatbotId}
          leadCaptureAllowed={leadCaptureAllowed}
          postChatFeedbackAllowed={postChatFeedbackAllowed}
          removeBrandingAllowed={removeBrandingAllowed}
          visitorTrackingAllowed={visitorTrackingAllowed}
          preChatEnabled={chatbot.pre_chat_gate_enabled}
          inChatEnabled={chatbot.lead_capture_enabled}
          postChatFeedbackEnabled={postChatFeedbackActive(
            normalizePostChatFeedback(chatbot)
          )}
          visitorTrackingEnabled={chatbot.visitor_tracking_enabled ?? false}
        />

        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Continue to Behavior"}
        </Button>
      </form>

      <div className="rounded-xl border bg-muted/30 p-4">
        <p className="mb-4 text-sm font-medium text-muted-foreground">Preview</p>
        {!widgetCustomizationAllowed ? (
          <p className="mb-3 text-xs text-muted-foreground">
            Live widget uses default styling on your plan. Copy changes preview
            below.
          </p>
        ) : null}
        <ChatPreview chatbot={previewBot} />
      </div>
    </div>
  );
}
