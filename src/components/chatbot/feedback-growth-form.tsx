"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePostChatFeedbackSettings } from "@/lib/actions/chatbot";
import {
  DEFAULT_POST_CHAT_FEEDBACK,
  type PostChatFeedbackConfig,
} from "@/lib/post-chat-feedback";
import { GrowthFeatureShell } from "@/components/chatbot/growth-feature-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface FeedbackGrowthFormProps {
  chatbotId: string;
  config: PostChatFeedbackConfig;
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
  disabled,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border p-4">
      <div>
        <Label htmlFor={id}>{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  );
}

export function FeedbackGrowthForm({
  chatbotId,
  config: initialConfig,
}: FeedbackGrowthFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [config, setConfig] = useState<PostChatFeedbackConfig>(initialConfig);

  function patchConfig(patch: Partial<PostChatFeedbackConfig>) {
    setConfig((current) => ({ ...current, ...patch }));
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();

    if (config.enabled && !config.resolution_enabled && !config.rating_enabled) {
      toast.error("Turn on the resolution prompt or star rating");
      return;
    }

    startTransition(async () => {
      try {
        await savePostChatFeedbackSettings(chatbotId, config);
        toast.success("Post-chat feedback saved");
        router.push(`/dashboard/chatbots/${chatbotId}/builder?step=3`);
        router.refresh();
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  const promptsDisabled = !config.enabled;

  return (
    <GrowthFeatureShell
      chatbotId={chatbotId}
      title="Post-chat feedback"
      description="Ask visitors if their issue was resolved and optionally collect a star rating before the thank-you screen."
    >
      <form onSubmit={handleSave} className="space-y-4">
        <ToggleRow
          id="feedback_enabled"
          label="Post-chat feedback"
          description="Show a feedback step after helpful bot replies."
          checked={config.enabled}
          onCheckedChange={(checked) => patchConfig({ enabled: checked })}
        />

        <ToggleRow
          id="resolution_enabled"
          label="Resolution prompt"
          description='Ask "Was your issue resolved?" with Yes / Not yet options.'
          checked={config.resolution_enabled}
          disabled={promptsDisabled}
          onCheckedChange={(checked) => patchConfig({ resolution_enabled: checked })}
        />

        <ToggleRow
          id="rating_enabled"
          label="Star rating"
          description="Let visitors rate the chat from 1 to 5 stars."
          checked={config.rating_enabled}
          disabled={promptsDisabled}
          onCheckedChange={(checked) => patchConfig({ rating_enabled: checked })}
        />

        <div className="space-y-2 rounded-lg border p-4">
          <Label htmlFor="resolution_prompt">Resolution prompt</Label>
          <Input
            id="resolution_prompt"
            value={config.resolution_prompt}
            disabled={promptsDisabled || !config.resolution_enabled}
            onChange={(e) => patchConfig({ resolution_prompt: e.target.value })}
            placeholder={DEFAULT_POST_CHAT_FEEDBACK.resolution_prompt}
          />
        </div>

        <div className="space-y-2 rounded-lg border p-4">
          <Label htmlFor="rating_prompt">Star rating prompt</Label>
          <Input
            id="rating_prompt"
            value={config.rating_prompt}
            disabled={promptsDisabled || !config.rating_enabled}
            onChange={(e) => patchConfig({ rating_prompt: e.target.value })}
            placeholder={DEFAULT_POST_CHAT_FEEDBACK.rating_prompt}
          />
        </div>

        <div className="space-y-2 rounded-lg border p-4">
          <Label htmlFor="thank_you_message">Thank-you message</Label>
          <Textarea
            id="thank_you_message"
            value={config.thank_you_message}
            disabled={promptsDisabled}
            rows={3}
            onChange={(e) => patchConfig({ thank_you_message: e.target.value })}
            placeholder={DEFAULT_POST_CHAT_FEEDBACK.thank_you_message}
          />
          <p className="text-xs text-muted-foreground">
            Shown on the thank-you screen after feedback is submitted.
          </p>
        </div>

        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save feedback settings"}
        </Button>
      </form>
    </GrowthFeatureShell>
  );
}
