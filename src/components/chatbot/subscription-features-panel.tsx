"use client";

import { Globe, History, MessageSquare, Sparkles, Tag } from "lucide-react";
import type { PreChatFormField } from "@/types/database";
import { PreChatGateEditor } from "@/components/chatbot/pre-chat-gate-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import Link from "next/link";

export interface LeadCaptureFormState {
  lead_capture_enabled: boolean;
  lead_capture_prompt: string;
  pre_chat_gate_enabled: boolean;
  pre_chat_gate_title: string;
  pre_chat_gate_description: string;
  pre_chat_gate_fields: PreChatFormField[];
  escalation_email: string;
}

interface SubscriptionFeaturesPanelProps {
  leadCaptureAllowed: boolean;
  removeBrandingAllowed: boolean;
  form: LeadCaptureFormState;
  onChange: (patch: Partial<LeadCaptureFormState>) => void;
}

const LOCKED_PRO_FEATURES = [
  {
    icon: MessageSquare,
    title: "Pre-chat lead form",
    description:
      "Gate chat with a custom form so visitors share contact details before messaging.",
  },
  {
    icon: Sparkles,
    title: "In-chat lead capture",
    description:
      "Collect name and email when the bot can't answer — with optional escalation alerts.",
  },
  {
    icon: Globe,
    title: "AI website import",
    description:
      "Scan your site and auto-build knowledge from your pages (available in the Knowledge step).",
  },
  {
    icon: History,
    title: "Conversation history",
    description:
      "Review full chat threads and resolution status from your dashboard.",
  },
] as const;

const LOCKED_CREATOR_FEATURES = [
  {
    icon: Tag,
    title: "Remove Quimbly branding",
    description: "Hide “Powered by Quimbly” on your embedded widget.",
  },
] as const;

function LockedFeatureRow({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof MessageSquare;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-3 rounded-lg border border-dashed bg-muted/10 p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export function SubscriptionFeaturesPanel({
  leadCaptureAllowed,
  removeBrandingAllowed,
  form,
  onChange,
}: SubscriptionFeaturesPanelProps) {
  return (
    <div className="space-y-4 rounded-xl border p-4">
      <div>
        <h3 className="text-sm font-semibold">Growth features</h3>
        <p className="text-sm text-muted-foreground">
          Lead capture, imports, and advanced widget options by plan.
        </p>
      </div>

      {leadCaptureAllowed ? (
        <div className="space-y-4">
          <PreChatGateEditor
            enabled={form.pre_chat_gate_enabled}
            onEnabledChange={(pre_chat_gate_enabled) =>
              onChange({ pre_chat_gate_enabled })
            }
            title={form.pre_chat_gate_title}
            onTitleChange={(pre_chat_gate_title) =>
              onChange({ pre_chat_gate_title })
            }
            description={form.pre_chat_gate_description}
            onDescriptionChange={(pre_chat_gate_description) =>
              onChange({ pre_chat_gate_description })
            }
            fields={form.pre_chat_gate_fields}
            onFieldsChange={(pre_chat_gate_fields) =>
              onChange({ pre_chat_gate_fields })
            }
          />

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="lead_capture">In-chat lead capture</Label>
              <p className="text-sm text-muted-foreground">
                Collect contact info when the bot can&apos;t answer
              </p>
            </div>
            <Switch
              id="lead_capture"
              checked={form.lead_capture_enabled}
              onCheckedChange={(lead_capture_enabled) =>
                onChange({ lead_capture_enabled })
              }
            />
          </div>

          {form.lead_capture_enabled && (
            <>
              <div className="space-y-2">
                <Label htmlFor="lead_capture_prompt">Lead capture prompt</Label>
                <Input
                  id="lead_capture_prompt"
                  value={form.lead_capture_prompt}
                  onChange={(e) =>
                    onChange({ lead_capture_prompt: e.target.value })
                  }
                  placeholder="Can I get your email to follow up?"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="escalation_email">Escalation email</Label>
                <Input
                  id="escalation_email"
                  type="email"
                  value={form.escalation_email}
                  onChange={(e) =>
                    onChange({ escalation_email: e.target.value })
                  }
                  placeholder="you@company.com"
                />
              </div>
            </>
          )}

          <p className="text-xs text-muted-foreground">
            AI website import is configured in the Knowledge step. Conversation
            history is available in your dashboard on Pro and above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {LOCKED_PRO_FEATURES.map((feature) => (
            <LockedFeatureRow key={feature.title} {...feature} />
          ))}
          <Button asChild size="sm" className="w-full sm:w-auto">
            <Link href="/dashboard/billing">Upgrade to Pro</Link>
          </Button>
        </div>
      )}

      {!removeBrandingAllowed && (
        <div className="space-y-3 border-t pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Creator plan
          </p>
          {LOCKED_CREATOR_FEATURES.map((feature) => (
            <LockedFeatureRow key={feature.title} {...feature} />
          ))}
          {!leadCaptureAllowed && (
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/billing">View plans</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
