"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { BotTone, Chatbot } from "@/types/database";
import { updateChatbotBehavior } from "@/lib/actions/chatbot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const TONES: { value: BotTone; label: string }[] = [
  { value: "friendly", label: "Friendly" },
  { value: "professional", label: "Professional" },
  { value: "concise", label: "Concise" },
  { value: "helpful", label: "Helpful" },
  { value: "sales_focused", label: "Sales focused" },
];

interface StepBehaviorProps {
  chatbot: Chatbot;
  chatbotId: string;
  leadCaptureAllowed: boolean;
}

export function StepBehavior({
  chatbot,
  chatbotId,
  leadCaptureAllowed,
}: StepBehaviorProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    tone: chatbot.tone,
    fallback_message: chatbot.fallback_message,
    lead_capture_enabled: leadCaptureAllowed && chatbot.lead_capture_enabled,
    lead_capture_prompt: chatbot.lead_capture_prompt ?? "",
    escalation_email: chatbot.escalation_email ?? "",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await updateChatbotBehavior(chatbotId, form);
        toast.success("Behavior saved");
        router.push(`/dashboard/chatbots/${chatbotId}/builder?step=5`);
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6">
      <div className="space-y-2">
        <Label>Conversation tone</Label>
        <Select
          value={form.tone}
          onValueChange={(v) => setForm({ ...form, tone: v as BotTone })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TONES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="fallback_message">Fallback message</Label>
        <Textarea
          id="fallback_message"
          rows={3}
          value={form.fallback_message}
          onChange={(e) =>
            setForm({ ...form, fallback_message: e.target.value })
          }
          required
        />
      </div>
      {leadCaptureAllowed && (
        <>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label htmlFor="lead_capture">Lead capture</Label>
              <p className="text-sm text-muted-foreground">
                Collect visitor contact info during conversations
              </p>
            </div>
            <Switch
              id="lead_capture"
              checked={form.lead_capture_enabled}
              onCheckedChange={(v) =>
                setForm({ ...form, lead_capture_enabled: v })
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
                    setForm({ ...form, lead_capture_prompt: e.target.value })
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
                    setForm({ ...form, escalation_email: e.target.value })
                  }
                />
              </div>
            </>
          )}
        </>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Continue to Publish"}
      </Button>
    </form>
  );
}
