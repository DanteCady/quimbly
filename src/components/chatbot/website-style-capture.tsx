"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export interface AppliedWebsiteStyle {
  primary_color: string;
  avatar_text: string;
  widget_user_bubble_color: string | null;
  widget_panel_background: string;
  widget_messages_background: string;
  logo_url: string | null;
}

interface WebsiteStyleCaptureProps {
  chatbotId: string;
  websiteUrl?: string | null;
  disabled?: boolean;
  onApplied: (style: AppliedWebsiteStyle) => void;
}

export function WebsiteStyleCapture({
  chatbotId,
  websiteUrl: savedWebsiteUrl,
  disabled = false,
  onApplied,
}: WebsiteStyleCaptureProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [overrideUrl, setOverrideUrl] = useState<string | null>(null);
  const websiteUrl = overrideUrl ?? savedWebsiteUrl ?? "";

  function handleApply() {
    if (!websiteUrl.trim()) {
      toast.error("Enter your website URL");
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch(
          `/api/chatbots/${chatbotId}/style/import-website`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ websiteUrl: websiteUrl.trim() }),
          }
        );
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
          data?: AppliedWebsiteStyle;
        };

        if (!response.ok || !payload.success || !payload.data) {
          throw new Error(payload.error ?? "Could not import styling");
        }

        onApplied(payload.data);
        toast.success("Applied brand styling from your website");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not import styling"
        );
      }
    });
  }

  return (
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1 space-y-2">
          <Label htmlFor="style-website-url" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            AI style from website
          </Label>
          <Input
            id="style-website-url"
            type="url"
            placeholder="https://yourcompany.com"
            value={websiteUrl}
            onChange={(e) => setOverrideUrl(e.target.value)}
            disabled={disabled || pending}
          />
          <p className="text-xs text-muted-foreground">
            Pulls brand colors from your site and applies them to the chat
            bubble, panel, and logo when available.
          </p>
        </div>
        <Button
          type="button"
          onClick={handleApply}
          disabled={disabled || pending || !websiteUrl.trim()}
          className="shrink-0"
        >
          {pending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Scanning…
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Apply AI style
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
