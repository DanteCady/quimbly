"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ChevronRight } from "lucide-react";
import {
  saveInChatLeadCaptureSettings,
  savePostChatFeedbackSettings,
  savePreChatGateSettings,
  saveVisitorTrackingSettings,
} from "@/lib/actions/chatbot";
import { DEFAULT_POST_CHAT_FEEDBACK } from "@/lib/post-chat-feedback";
import { DEFAULT_VISITOR_TRACKING_CONFIG } from "@/lib/visitor-tracking";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface SubscriptionFeaturesPanelProps {
  chatbotId: string;
  leadCaptureAllowed: boolean;
  postChatFeedbackAllowed: boolean;
  removeBrandingAllowed: boolean;
  visitorTrackingAllowed: boolean;
  preChatEnabled: boolean;
  inChatEnabled: boolean;
  postChatFeedbackEnabled: boolean;
  visitorTrackingEnabled: boolean;
}

function UpgradeBadge({ plan }: { plan: "Pro" | "Creator" }) {
  return (
    <Link href="/dashboard/billing">
      <Badge
        variant="secondary"
        className="cursor-pointer border-primary/20 bg-primary/10 font-normal text-primary hover:bg-primary/15"
      >
        Upgrade to {plan}
      </Badge>
    </Link>
  );
}

function FeatureRow({
  id,
  title,
  description,
  checked,
  disabled,
  configureHref,
  onToggle,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  configureHref?: string;
  onToggle?: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 p-4">
      {configureHref && !disabled ? (
        <Link
          href={configureHref}
          className="min-w-0 flex-1 rounded-md transition-colors hover:bg-muted/40 -m-2 p-2"
        >
          <p className="text-sm font-medium">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
          {checked ? (
            <p className="mt-1 text-xs font-medium text-primary">Edit settings</p>
          ) : null}
        </Link>
      ) : (
        <div className="min-w-0 flex-1">
          <Label htmlFor={id}>{title}</Label>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      )}

      <div className="flex shrink-0 items-center gap-2">
        {checked ? (
          <Badge variant="success" className="hidden sm:inline-flex">
            On
          </Badge>
        ) : null}
        {configureHref && checked && !disabled ? (
          <Button variant="ghost" size="icon" className="h-8 w-8 sm:hidden" asChild>
            <Link href={configureHref} aria-label={`Edit ${title}`}>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        ) : null}
        <Switch
          id={id}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onToggle}
          className="shrink-0"
        />
      </div>
    </div>
  );
}

export function SubscriptionFeaturesPanel({
  chatbotId,
  leadCaptureAllowed,
  postChatFeedbackAllowed,
  removeBrandingAllowed,
  visitorTrackingAllowed,
  preChatEnabled,
  inChatEnabled,
  postChatFeedbackEnabled,
  visitorTrackingEnabled,
}: SubscriptionFeaturesPanelProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handlePreChatToggle(checked: boolean) {
    if (!leadCaptureAllowed || pending) return;

    if (checked) {
      router.push(`/dashboard/chatbots/${chatbotId}/builder/growth/pre-chat`);
      return;
    }

    startTransition(async () => {
      try {
        await savePreChatGateSettings(chatbotId, {
          enabled: false,
          title: "Before we chat",
          description: "",
          fields: [],
        });
        toast.success("Pre-chat form turned off");
        router.refresh();
      } catch {
        toast.error("Failed to update pre-chat form");
      }
    });
  }

  function handleInChatToggle(checked: boolean) {
    if (!leadCaptureAllowed || pending) return;

    if (checked) {
      router.push(`/dashboard/chatbots/${chatbotId}/builder/growth/in-chat`);
      return;
    }

    startTransition(async () => {
      try {
        await saveInChatLeadCaptureSettings(chatbotId, {
          enabled: false,
          prompt: "",
          escalation_email: "",
        });
        toast.success("In-chat lead capture turned off");
        router.refresh();
      } catch {
        toast.error("Failed to update in-chat lead capture");
      }
    });
  }

  function handleBrandingOpen() {
    if (!removeBrandingAllowed || pending) return;
    router.push(`/dashboard/chatbots/${chatbotId}/builder/growth/branding`);
  }

  function handleTrackingToggle(checked: boolean) {
    if (!visitorTrackingAllowed || pending) return;

    if (checked) {
      router.push(`/dashboard/chatbots/${chatbotId}/builder/growth/tracking`);
      return;
    }

    startTransition(async () => {
      try {
        await saveVisitorTrackingSettings(chatbotId, {
          enabled: false,
          config: DEFAULT_VISITOR_TRACKING_CONFIG,
        });
        toast.success("Digital user tracking turned off");
        router.refresh();
      } catch {
        toast.error("Failed to update digital user tracking");
      }
    });
  }

  function handleFeedbackToggle(checked: boolean) {
    if (!postChatFeedbackAllowed || pending) return;

    if (checked) {
      router.push(`/dashboard/chatbots/${chatbotId}/builder/growth/feedback`);
      return;
    }

    startTransition(async () => {
      try {
        await savePostChatFeedbackSettings(chatbotId, {
          ...DEFAULT_POST_CHAT_FEEDBACK,
          enabled: false,
        });
        toast.success("Post-chat feedback turned off");
        router.refresh();
      } catch {
        toast.error("Failed to update post-chat feedback");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Lead capture</h3>
            <p className="text-sm text-muted-foreground">
              Turn a feature on to configure it on its own page.
            </p>
          </div>
          {!leadCaptureAllowed ? <UpgradeBadge plan="Pro" /> : null}
        </div>

        <div className="overflow-hidden rounded-lg border">
          <FeatureRow
            id="pre_chat_gate"
            title="Pre-chat form"
            description="Require a short form before the first message."
            checked={leadCaptureAllowed && preChatEnabled}
            disabled={!leadCaptureAllowed || pending}
            configureHref={
              leadCaptureAllowed
                ? `/dashboard/chatbots/${chatbotId}/builder/growth/pre-chat`
                : undefined
            }
            onToggle={handlePreChatToggle}
          />

          <div className="border-t">
            <FeatureRow
              id="lead_capture"
              title="In-chat fallback"
              description="Ask for email when the bot can't answer."
              checked={leadCaptureAllowed && inChatEnabled}
              disabled={!leadCaptureAllowed || pending}
              configureHref={
                leadCaptureAllowed
                  ? `/dashboard/chatbots/${chatbotId}/builder/growth/in-chat`
                  : undefined
              }
              onToggle={handleInChatToggle}
            />
          </div>
        </div>

        {!leadCaptureAllowed ? (
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/billing">Compare plans</Link>
          </Button>
        ) : null}
      </div>

      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Digital user tracking</h3>
            <p className="text-sm text-muted-foreground">
              Identify visitors, capture page context, and sync events with
              analytics.
            </p>
          </div>
          {!visitorTrackingAllowed ? <UpgradeBadge plan="Pro" /> : null}
        </div>

        <div className="overflow-hidden rounded-lg border">
          <FeatureRow
            id="visitor_tracking"
            title="Visitor tracking configuration"
            description="Pass logged-in user IDs, page context, time-on-page prompts, and widget events to your stack."
            checked={visitorTrackingAllowed && visitorTrackingEnabled}
            disabled={!visitorTrackingAllowed || pending}
            configureHref={
              visitorTrackingAllowed
                ? `/dashboard/chatbots/${chatbotId}/builder/growth/tracking`
                : undefined
            }
            onToggle={handleTrackingToggle}
          />
        </div>

        {!visitorTrackingAllowed ? (
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/billing">Compare plans</Link>
          </Button>
        ) : null}
      </div>

      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Post-chat feedback</h3>
            <p className="text-sm text-muted-foreground">
              Ask if the issue was resolved and collect optional star ratings.
            </p>
          </div>
          {!postChatFeedbackAllowed ? <UpgradeBadge plan="Pro" /> : null}
        </div>

        <div className="overflow-hidden rounded-lg border">
          <FeatureRow
            id="post_chat_feedback"
            title="Feedback & ratings"
            description="Resolution prompt, 1–5 star rating, and a thank-you screen."
            checked={postChatFeedbackAllowed && postChatFeedbackEnabled}
            disabled={!postChatFeedbackAllowed || pending}
            configureHref={
              postChatFeedbackAllowed
                ? `/dashboard/chatbots/${chatbotId}/builder/growth/feedback`
                : undefined
            }
            onToggle={handleFeedbackToggle}
          />
        </div>

        {!postChatFeedbackAllowed ? (
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/billing">Compare plans</Link>
          </Button>
        ) : null}
      </div>

      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Widget branding</h3>
            <p className="text-sm text-muted-foreground">
              Remove Quimbly attribution from your embed.
            </p>
          </div>
          {!removeBrandingAllowed ? <UpgradeBadge plan="Creator" /> : null}
        </div>

        <div className="overflow-hidden rounded-lg border">
          <FeatureRow
            id="remove_branding"
            title="Remove Quimbly branding"
            description={
              removeBrandingAllowed
                ? "Included on your plan — view details."
                : "Show a clean widget without Quimbly attribution."
            }
            checked={removeBrandingAllowed}
            disabled={!removeBrandingAllowed || pending}
            configureHref={
              removeBrandingAllowed
                ? `/dashboard/chatbots/${chatbotId}/builder/growth/branding`
                : undefined
            }
            onToggle={(checked) => {
              if (checked) handleBrandingOpen();
            }}
          />
        </div>
      </div>
    </div>
  );
}
