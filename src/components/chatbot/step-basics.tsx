"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Chatbot, ChatbotGoal } from "@/types/database";
import { updateChatbotBasics } from "@/lib/actions/chatbot";
import { WebsiteAutoCapture } from "@/components/chatbot/website-auto-capture";
import { PlanUpgradeCard } from "@/components/dashboard/plan-upgrade-card";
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

const GOALS: { value: ChatbotGoal; label: string }[] = [
  { value: "support", label: "Customer support" },
  { value: "sales", label: "Sales assistant" },
  { value: "lead_capture", label: "Lead capture" },
  { value: "faq", label: "FAQ bot" },
  { value: "booking_help", label: "Booking help" },
  { value: "other", label: "Other" },
];

interface StepBasicsProps {
  chatbot: Chatbot;
  chatbotId: string;
  websiteImportAllowed: boolean;
}

export function StepBasics({
  chatbot,
  chatbotId,
  websiteImportAllowed,
}: StepBasicsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    name: chatbot.name,
    business_name: chatbot.business_name,
    website_url: chatbot.website_url ?? "",
    business_description: chatbot.business_description ?? "",
    goal: chatbot.goal,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await updateChatbotBasics(chatbotId, form);
        toast.success("Basics saved");
        router.push(`/dashboard/chatbots/${chatbotId}/builder?step=2`);
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6">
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
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {GOALS.map((g) => (
              <SelectItem key={g.value} value={g.value}>
                {g.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Continue to Knowledge"}
      </Button>
    </form>
  );
}
