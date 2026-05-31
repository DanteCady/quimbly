"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { saveVisitorTrackingSettings } from "@/lib/actions/chatbot";
import {
  DEFAULT_PROACTIVE_MESSAGE,
  type VisitorTrackingConfig,
  type VisitorTrackingTrait,
} from "@/lib/visitor-tracking";
import { GrowthFeatureShell } from "@/components/chatbot/growth-feature-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface TrackingGrowthFormProps {
  chatbotId: string;
  config: VisitorTrackingConfig;
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border p-4">
      <div>
        <Label htmlFor={id}>{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export function TrackingGrowthForm({
  chatbotId,
  config: initialConfig,
}: TrackingGrowthFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [config, setConfig] = useState<VisitorTrackingConfig>(initialConfig);

  function patchConfig(patch: Partial<VisitorTrackingConfig>) {
    setConfig((current) => ({ ...current, ...patch }));
  }

  function updateTrait(index: number, patch: Partial<VisitorTrackingTrait>) {
    setConfig((current) => ({
      ...current,
      custom_traits: current.custom_traits.map((trait, i) =>
        i === index ? { ...trait, ...patch } : trait
      ),
    }));
  }

  function addTrait() {
    setConfig((current) => ({
      ...current,
      custom_traits: [
        ...current.custom_traits,
        { key: "plan", attribute: "data-user-plan" },
      ],
    }));
  }

  function removeTrait(index: number) {
    setConfig((current) => ({
      ...current,
      custom_traits: current.custom_traits.filter((_, i) => i !== index),
    }));
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();

    if (
      config.proactive_enabled &&
      (config.proactive_delay_seconds < 5 || config.proactive_delay_seconds > 600)
    ) {
      toast.error("Time on page must be between 5 and 600 seconds");
      return;
    }

    if (config.proactive_enabled && !config.proactive_message.trim()) {
      toast.error("Add a message for the proactive chat prompt");
      return;
    }

    startTransition(async () => {
      try {
        await saveVisitorTrackingSettings(chatbotId, {
          enabled: true,
          config,
        });
        toast.success("Digital user tracking saved");
        router.push(`/dashboard/chatbots/${chatbotId}/builder?step=3`);
        router.refresh();
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  return (
    <GrowthFeatureShell
      chatbotId={chatbotId}
      title="Digital user tracking"
      description="Identify visitors, capture page context, show time-on-page chat invites, and forward widget events to your analytics stack."
    >
      <form onSubmit={handleSave} className="space-y-6">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Visitor identity</h3>
          <ToggleRow
            id="capture_page_context"
            label="Page context"
            description="Store page URL, referrer, and title on conversations and leads."
            checked={config.capture_page_context}
            onCheckedChange={(checked) =>
              patchConfig({ capture_page_context: checked })
            }
          />
          <ToggleRow
            id="identify_user_id"
            label="User ID from embed"
            description='Optional — when someone is logged in, pass their ID via data-user-id on the script tag.'
            checked={config.identify_user_id}
            onCheckedChange={(checked) =>
              patchConfig({ identify_user_id: checked })
            }
          />
          <ToggleRow
            id="identify_user_email"
            label="User email from embed"
            description="Optional — only for signed-in users via data-user-email."
            checked={config.identify_user_email}
            onCheckedChange={(checked) =>
              patchConfig({ identify_user_email: checked })
            }
          />
          <ToggleRow
            id="identify_user_name"
            label="User name from embed"
            description="Optional — only for signed-in users via data-user-name."
            checked={config.identify_user_name}
            onCheckedChange={(checked) =>
              patchConfig({ identify_user_name: checked })
            }
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Custom traits</h3>
              <p className="text-sm text-muted-foreground">
                Map extra data attributes from your embed tag to visitor metadata.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addTrait}>
              <Plus className="mr-2 h-4 w-4" />
              Add trait
            </Button>
          </div>

          {config.custom_traits.length === 0 ? (
            <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              No custom traits yet. Add one to capture values like plan tier or
              account type.
            </p>
          ) : (
            <div className="space-y-3">
              {config.custom_traits.map((trait, index) => (
                <div
                  key={`${trait.key}-${index}`}
                  className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_1fr_auto]"
                >
                  <div className="space-y-2">
                    <Label>Metadata key</Label>
                    <Input
                      value={trait.key}
                      onChange={(e) =>
                        updateTrait(index, { key: e.target.value })
                      }
                      placeholder="plan"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Script attribute</Label>
                    <Input
                      value={trait.attribute}
                      onChange={(e) =>
                        updateTrait(index, { attribute: e.target.value })
                      }
                      placeholder="data-user-plan"
                      required
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTrait(index)}
                      aria-label="Remove trait"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Proactive chat invite</h3>
          <p className="text-sm text-muted-foreground">
            After someone spends time on the page, show a friendly prompt above
            the widget bubble.
          </p>
          <ToggleRow
            id="proactive_enabled"
            label="Time-on-page prompt"
            description="Pop up a short message once the visitor has been on the page long enough."
            checked={config.proactive_enabled}
            onCheckedChange={(checked) =>
              patchConfig({ proactive_enabled: checked })
            }
          />
          {config.proactive_enabled ? (
            <div className="space-y-4 rounded-lg border p-4">
              <div className="space-y-2">
                <Label htmlFor="proactive_delay_seconds">
                  Show after (seconds on page)
                </Label>
                <Input
                  id="proactive_delay_seconds"
                  type="number"
                  min={5}
                  max={600}
                  value={config.proactive_delay_seconds}
                  onChange={(e) =>
                    patchConfig({
                      proactive_delay_seconds: Number(e.target.value) || 45,
                    })
                  }
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Between 5 seconds and 10 minutes. Default is 45 seconds.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="proactive_message">Prompt message</Label>
                <Textarea
                  id="proactive_message"
                  rows={3}
                  value={config.proactive_message}
                  onChange={(e) =>
                    patchConfig({ proactive_message: e.target.value })
                  }
                  placeholder={DEFAULT_PROACTIVE_MESSAGE}
                  required
                />
              </div>
              <ToggleRow
                id="proactive_once_per_session"
                label="Once per visit"
                description="Only show the prompt once per browser session."
                checked={config.proactive_once_per_session}
                onCheckedChange={(checked) =>
                  patchConfig({ proactive_once_per_session: checked })
                }
              />
              <ToggleRow
                id="track_proactive_prompt"
                label="Track prompt in analytics"
                description="Fire a quimbly_proactive_prompt event when the invite appears."
                checked={config.track_proactive_prompt}
                onCheckedChange={(checked) =>
                  patchConfig({ track_proactive_prompt: checked })
                }
              />
            </div>
          ) : null}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Analytics forwarding</h3>
          <ToggleRow
            id="forward_to_data_layer"
            label="Google Tag Manager / dataLayer"
            description="Push quimbly_* events to window.dataLayer for GTM, GA4, or Meta tags."
            checked={config.forward_to_data_layer}
            onCheckedChange={(checked) =>
              patchConfig({ forward_to_data_layer: checked })
            }
          />
          <ToggleRow
            id="track_widget_open"
            label="Widget opened"
            description="Fire an event when a visitor opens the chat widget."
            checked={config.track_widget_open}
            onCheckedChange={(checked) =>
              patchConfig({ track_widget_open: checked })
            }
          />
          <ToggleRow
            id="track_messages"
            label="Message sent"
            description="Fire an event when a visitor sends a chat message."
            checked={config.track_messages}
            onCheckedChange={(checked) =>
              patchConfig({ track_messages: checked })
            }
          />
          <ToggleRow
            id="track_leads"
            label="Lead captured"
            description="Fire an event when a lead form is submitted."
            checked={config.track_leads}
            onCheckedChange={(checked) =>
              patchConfig({ track_leads: checked })
            }
          />
        </div>

        <div className="space-y-4 rounded-lg border bg-muted/30 p-4 text-sm">
          <div>
            <p className="font-medium">Every visitor (no extra setup)</p>
            <p className="mt-1 text-muted-foreground">
              Random and logged-out visitors are tracked automatically. Quimbly
              assigns an anonymous ID in the browser, and page context (URL,
              referrer, title) is captured when those toggles are on.
            </p>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-md border bg-background p-3 text-xs text-muted-foreground">
{`<script
  src="https://your-domain.com/widget/quimbly.js"
  data-chatbot-id="${chatbotId}"
></script>`}
            </pre>
          </div>

          <div>
            <p className="font-medium">Logged-in users (optional)</p>
            <p className="mt-1 text-muted-foreground">
              Only add identity attributes when your site knows who someone is.
              Do not hardcode values — inject the current user from your app
              (server template, CMS, or a short script after login).
            </p>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-md border bg-background p-3 text-xs text-muted-foreground">
{`<!-- Server-rendered when user is signed in -->
<script
  src="https://your-domain.com/widget/quimbly.js"
  data-chatbot-id="${chatbotId}"
  data-user-id="{{ currentUser.id }}"
  data-user-email="{{ currentUser.email }}"
></script>

<!-- Or set attributes in JS after you know the user -->
<script>
  var s = document.createElement("script");
  s.src = "https://your-domain.com/widget/quimbly.js";
  s.setAttribute("data-chatbot-id", "${chatbotId}");
  if (window.currentUser) {
    s.setAttribute("data-user-id", window.currentUser.id);
    s.setAttribute("data-user-email", window.currentUser.email);
  }
  document.body.appendChild(s);
</script>`}
            </pre>
            <p className="mt-2 text-xs text-muted-foreground">
              If a visitor is anonymous, those attributes are simply omitted —
              tracking still works with the anonymous Quimbly visitor ID.
            </p>
          </div>
        </div>

        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save & return"}
        </Button>
      </form>
    </GrowthFeatureShell>
  );
}
