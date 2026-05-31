"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import type { Chatbot, ChatbotGoal } from "@/types/database";
import { updateChatbotBasics } from "@/lib/actions/chatbot";
import {
  CHATBOT_GOAL_OPTIONS,
  chatbotGoalLabel,
} from "@/lib/chatbot-goals";
import { WebsiteAutoCapture } from "@/components/chatbot/website-auto-capture";
import { PlanUpgradeCard } from "@/components/dashboard/plan-upgrade-card";
import { Badge } from "@/components/ui/badge";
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
import { toast } from "sonner";

interface StepBasicsProps {
  chatbot: Chatbot;
  chatbotId: string;
  websiteImportAllowed: boolean;
  aiReview?: boolean;
  clientWorkspaces?: { id: string; company_name: string | null; client_name: string }[];
}

export function StepBasics({
  chatbot,
  chatbotId,
  websiteImportAllowed,
  aiReview = false,
  clientWorkspaces = [],
}: StepBasicsProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [recommendedGoal] = useState(chatbot.goal);
  const [form, setForm] = useState({
    name: chatbot.name,
    business_name: chatbot.business_name,
    website_url: chatbot.website_url ?? "",
    business_description: chatbot.business_description ?? "",
    goal: chatbot.goal,
    client_workspace_id: chatbot.client_workspace_id ?? "",
  });

  function saveBasics(destination: "continue" | "later") {
    if (formRef.current && !formRef.current.reportValidity()) {
      return;
    }

    startTransition(async () => {
      try {
        await updateChatbotBasics(chatbotId, {
          ...form,
          client_workspace_id: form.client_workspace_id || null,
        });
        toast.success(
          destination === "continue"
            ? "Basics saved"
            : "Saved for later — finish setup anytime from Chatbots"
        );
        router.push(
          destination === "continue"
            ? `/dashboard/chatbots/${chatbotId}/builder?step=2`
            : "/dashboard/chatbots"
        );
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveBasics("continue");
  }

  function handleSaveForLater() {
    saveBasics("later");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        {aiReview ? (
          <div className="flex gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-muted-foreground">
              We filled in your basics from your website. Review the recommended
              primary goal below — you can change it anytime.
            </p>
          </div>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="name">Chatbot name</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="business_name">Business name</Label>
          <Input
            id="business_name"
            value={form.business_name}
            onChange={(e) => setForm({ ...form, business_name: e.target.value })}
            required
          />
        </div>
        {clientWorkspaces.length > 0 ? (
          <div className="space-y-2">
            <Label>Client</Label>
            <Select
              value={form.client_workspace_id || "none"}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  client_workspace_id: v === "none" ? "" : v,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Assign to a client" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No client assigned</SelectItem>
                {clientWorkspaces.map((ws) => (
                  <SelectItem key={ws.id} value={ws.id}>
                    {ws.company_name || ws.client_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="website_url">Website URL</Label>
          <Input
            id="website_url"
            type="url"
            placeholder="https://example.com"
            value={form.website_url}
            onChange={(e) => setForm({ ...form, website_url: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="business_description">Business description</Label>
          <Textarea
            id="business_description"
            rows={4}
            placeholder="What does your business do?"
            value={form.business_description}
            onChange={(e) =>
              setForm({ ...form, business_description: e.target.value })
            }
          />
        </div>
        <div className="space-y-2">
          <Label>Primary goal</Label>
          <Select
            value={form.goal}
            onValueChange={(v) => setForm({ ...form, goal: v as ChatbotGoal })}
          >
            <SelectTrigger>
              <SelectValue>
                <span className="flex items-center gap-2">
                  {chatbotGoalLabel(form.goal)}
                  {aiReview && form.goal === recommendedGoal ? (
                    <Badge
                      variant="secondary"
                      className="border-primary/20 bg-primary/10 font-normal text-primary"
                    >
                      Recommended
                    </Badge>
                  ) : null}
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {CHATBOT_GOAL_OPTIONS.map((g) => (
                <SelectItem key={g.value} value={g.value}>
                  <span className="flex items-center gap-2">
                    {g.label}
                    {aiReview && g.value === recommendedGoal ? (
                      <Badge
                        variant="secondary"
                        className="border-primary/20 bg-primary/10 font-normal text-primary"
                      >
                        Recommended
                      </Badge>
                    ) : null}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving..." : "Continue to Knowledge"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={handleSaveForLater}
          >
            Save for later
          </Button>
        </div>
      </form>

      <aside className="space-y-6 lg:sticky lg:top-6">
        {websiteImportAllowed ? (
          <WebsiteAutoCapture
            chatbotId={chatbotId}
            websiteUrl={form.website_url || chatbot.website_url}
            scope="description"
            onDescriptionCaptured={({ businessDescription, websiteUrl }) => {
              setForm((current) => ({
                ...current,
                business_description: businessDescription,
                website_url: websiteUrl,
              }));
            }}
          />
        ) : (
          <PlanUpgradeCard
            title="Auto-fill business description (Pro)"
            description="Scan your website with AI and generate a factual business description automatically."
          />
        )}
      </aside>
    </div>
  );
}
