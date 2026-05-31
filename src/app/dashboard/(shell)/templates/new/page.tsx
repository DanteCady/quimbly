"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { toast } from "sonner";
import type { TemplateVisibility, BotTone } from "@/types/database";

export default function NewTemplatePage() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: "",
    description: "",
    niche: "",
    visibility: "private" as TemplateVisibility,
    default_tone: "friendly" as BotTone,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("bot_templates")
        .insert({
          owner_user_id: user.id,
          name: form.name,
          description: form.description || null,
          niche: form.niche || null,
          visibility: form.visibility,
          status: "draft",
          default_welcome_message: "Hi! How can I help you today?",
          default_placeholder_text: "Type a message...",
          default_tone: form.default_tone,
          default_fallback_message: "I'm not sure about that. Let me help you find an answer.",
          default_primary_color: "#6366f1",
          licensing_enabled: form.visibility === "licensable",
        })
        .select("id")
        .single();

      if (error) {
        toast.error("Failed to create template");
        return;
      }

      toast.success("Template created");
      router.push(`/dashboard/templates/${data.id}/builder`);
    });
  }

  return (
    <div className="mx-auto max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Create template</CardTitle>
          <CardDescription>
            Define a reusable chatbot configuration for your niche or clients.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Template name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="niche">Niche</Label>
              <Input
                id="niche"
                placeholder="e.g. Real estate, SaaS"
                value={form.niche}
                onChange={(e) => setForm({ ...form, niche: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Visibility</Label>
              <Select
                value={form.visibility}
                onValueChange={(v) =>
                  setForm({ ...form, visibility: v as TemplateVisibility })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="shareable">Shareable</SelectItem>
                  <SelectItem value="licensable">Licensable</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating..." : "Create template"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
