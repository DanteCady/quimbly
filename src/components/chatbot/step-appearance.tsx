"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Chatbot, WidgetPosition } from "@/types/database";
import { updateChatbotAppearance } from "@/lib/actions/chatbot";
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
import { ChatPreview } from "@/components/chatbot/chat-preview";
import { toast } from "sonner";

interface StepAppearanceProps {
  chatbot: Chatbot;
  chatbotId: string;
}

export function StepAppearance({ chatbot, chatbotId }: StepAppearanceProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    welcome_message: chatbot.welcome_message,
    placeholder_text: chatbot.placeholder_text,
    primary_color: chatbot.primary_color,
    avatar_text: chatbot.avatar_text,
    position: chatbot.position,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await updateChatbotAppearance(chatbotId, form);
        toast.success("Appearance saved");
        router.push(`/dashboard/chatbots/${chatbotId}/builder?step=4`);
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  const previewBot = { ...chatbot, ...form };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="welcome_message">Welcome message</Label>
          <Input
            id="welcome_message"
            value={form.welcome_message}
            onChange={(e) =>
              setForm({ ...form, welcome_message: e.target.value })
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
              setForm({ ...form, placeholder_text: e.target.value })
            }
            required
          />
        </div>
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
                  setForm({ ...form, primary_color: e.target.value })
                }
              />
              <Input
                value={form.primary_color}
                onChange={(e) =>
                  setForm({ ...form, primary_color: e.target.value })
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="avatar_text">Avatar text</Label>
            <Input
              id="avatar_text"
              maxLength={3}
              value={form.avatar_text}
              onChange={(e) =>
                setForm({ ...form, avatar_text: e.target.value })
              }
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Widget position</Label>
          <Select
            value={form.position}
            onValueChange={(v) =>
              setForm({ ...form, position: v as WidgetPosition })
            }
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
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Continue to Behavior"}
        </Button>
      </form>

      <div className="rounded-xl border bg-muted/30 p-4">
        <p className="mb-4 text-sm font-medium text-muted-foreground">Preview</p>
        <ChatPreview chatbot={previewBot} />
      </div>
    </div>
  );
}
