"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { BotTone, Chatbot } from "@/types/database";
import { updateChatbotBehavior } from "@/lib/actions/chatbot";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
}

export function StepBehavior({ chatbot, chatbotId }: StepBehaviorProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    tone: chatbot.tone,
    fallback_message: chatbot.fallback_message,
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
      <div>
        <h3 className="text-sm font-semibold">Conversation behavior</h3>
        <p className="text-sm text-muted-foreground">
          How your bot speaks and responds when it doesn&apos;t know an answer.
        </p>
      </div>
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
        <p className="text-xs text-muted-foreground">
          Shown when the bot can&apos;t answer from your knowledge. Pair with
          in-chat lead capture in Appearance (Pro) to collect follow-ups.
        </p>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Continue to Publish"}
      </Button>
    </form>
  );
}
