"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveInChatLeadCaptureSettings } from "@/lib/actions/chatbot";
import { GrowthFeatureShell } from "@/components/chatbot/growth-feature-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface InChatGrowthFormProps {
  chatbotId: string;
  prompt: string;
  escalationEmail: string;
}

export function InChatGrowthForm({
  chatbotId,
  prompt: initialPrompt,
  escalationEmail: initialEscalationEmail,
}: InChatGrowthFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [prompt, setPrompt] = useState(initialPrompt);
  const [escalationEmail, setEscalationEmail] = useState(initialEscalationEmail);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await saveInChatLeadCaptureSettings(chatbotId, {
          enabled: true,
          prompt,
          escalation_email: escalationEmail,
        });
        toast.success("In-chat lead capture saved");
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
      title="In-chat fallback"
      description="Ask for contact info when the bot can't answer from your knowledge."
    >
      <form onSubmit={handleSave} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="lead_capture_prompt">Prompt</Label>
          <Input
            id="lead_capture_prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Can I get your email to follow up?"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="escalation_email">Notify me at</Label>
          <Input
            id="escalation_email"
            type="email"
            value={escalationEmail}
            onChange={(e) => setEscalationEmail(e.target.value)}
            placeholder="you@company.com"
          />
          <p className="text-xs text-muted-foreground">
            Optional — get an email when a lead is captured in chat.
          </p>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save & return"}
        </Button>
      </form>
    </GrowthFeatureShell>
  );
}
