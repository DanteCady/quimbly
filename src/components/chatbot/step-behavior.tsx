"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { BotTone, Chatbot } from "@/types/database";
import { updateChatbotBehavior } from "@/lib/actions/chatbot";
import {
  COMMON_TIMEZONES,
  DEFAULT_ACTIVE_HOURS_DAYS,
  WEEKDAY_OPTIONS,
} from "@/lib/active-hours";
import { Button } from "@/components/ui/button";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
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
    active_hours_enabled: chatbot.active_hours_enabled ?? false,
    active_hours_timezone:
      chatbot.active_hours_timezone ?? "America/New_York",
    active_hours_start: chatbot.active_hours_start ?? "09:00",
    active_hours_end: chatbot.active_hours_end ?? "17:00",
    active_hours_days:
      chatbot.active_hours_days?.length > 0
        ? chatbot.active_hours_days
        : DEFAULT_ACTIVE_HOURS_DAYS,
    outside_hours_message:
      chatbot.outside_hours_message ??
      "We're away right now. Please check back during our business hours.",
  });

  function toggleDay(day: number) {
    setForm((current) => {
      const days = current.active_hours_days.includes(day)
        ? current.active_hours_days.filter((value) => value !== day)
        : [...current.active_hours_days, day].sort((a, b) => a - b);

      return { ...current, active_hours_days: days.length ? days : [day] };
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (form.active_hours_enabled && form.active_hours_days.length === 0) {
      toast.error("Select at least one active day");
      return;
    }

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
    <form onSubmit={handleSubmit} className="w-full max-w-3xl space-y-6">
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

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-base">Active hours</CardTitle>
              <CardDescription>
                Limit live chat to specific days and times. Outside those hours,
                visitors see your offline message instead.
              </CardDescription>
            </div>
            <Switch
              checked={form.active_hours_enabled}
              onCheckedChange={(checked) =>
                setForm({ ...form, active_hours_enabled: checked })
              }
              aria-label="Enable active hours"
            />
          </div>
        </CardHeader>
        {form.active_hours_enabled && (
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Timezone</Label>
              <Select
                value={form.active_hours_timezone}
                onValueChange={(value) =>
                  setForm({ ...form, active_hours_timezone: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_TIMEZONES.map((timezone) => (
                    <SelectItem key={timezone.value} value={timezone.value}>
                      {timezone.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="active_hours_start">Start time</Label>
                <input
                  id="active_hours_start"
                  type="time"
                  value={form.active_hours_start}
                  onChange={(e) =>
                    setForm({ ...form, active_hours_start: e.target.value })
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="active_hours_end">End time</Label>
                <input
                  id="active_hours_end"
                  type="time"
                  value={form.active_hours_end}
                  onChange={(e) =>
                    setForm({ ...form, active_hours_end: e.target.value })
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Active days</Label>
              <div className="flex flex-wrap gap-2">
                {WEEKDAY_OPTIONS.map((day) => {
                  const selected = form.active_hours_days.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={cn(
                        "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="outside_hours_message">Outside hours message</Label>
              <Textarea
                id="outside_hours_message"
                rows={3}
                value={form.outside_hours_message}
                onChange={(e) =>
                  setForm({ ...form, outside_hours_message: e.target.value })
                }
                required
              />
              <p className="text-xs text-muted-foreground">
                Shown in the widget when someone opens chat outside your active
                hours.
              </p>
            </div>
          </CardContent>
        )}
      </Card>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Continue to Publish"}
      </Button>
    </form>
  );
}
