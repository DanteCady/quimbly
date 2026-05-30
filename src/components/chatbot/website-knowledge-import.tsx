"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

interface WebsiteKnowledgeImportProps {
  chatbotId: string;
  websiteUrl?: string | null;
}

export function WebsiteKnowledgeImport({
  chatbotId,
  websiteUrl: savedWebsiteUrl,
}: WebsiteKnowledgeImportProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [overrideUrl, setOverrideUrl] = useState<string | null>(null);
  const websiteUrl = overrideUrl ?? savedWebsiteUrl ?? "";
  const isFromBasics = Boolean(savedWebsiteUrl && overrideUrl === null);

  function handleImport(e: React.FormEvent) {
    e.preventDefault();
    if (!websiteUrl.trim()) {
      toast.error("Enter your website URL");
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch(
          `/api/chatbots/${chatbotId}/knowledge/import-website`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ websiteUrl: websiteUrl.trim() }),
          }
        );

        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
          data?: { imported: number; pagesScanned: number };
        };

        if (!response.ok || !payload.success) {
          throw new Error(payload.error ?? "Import failed");
        }

        toast.success(
          `Imported ${payload.data?.imported ?? 0} knowledge items from ${payload.data?.pagesScanned ?? 0} page(s)`
        );
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to import website"
        );
      }
    });
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Globe className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base">Auto-capture from website</CardTitle>
            <CardDescription>
              {isFromBasics
                ? "Using the website URL from your Basics step."
                : "We scan your site and use AI to extract knowledge your bot can use."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleImport} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="import-website-url">Website URL</Label>
            <Input
              id="import-website-url"
              type="url"
              placeholder="https://yourbusiness.com"
              value={websiteUrl}
              onChange={(e) => setOverrideUrl(e.target.value)}
              disabled={pending}
              required
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Scans your homepage plus key pages (about, services, FAQ, contact).
            Only public facts are extracted — nothing is invented.
          </p>
          <Button type="submit" disabled={pending || !websiteUrl.trim()}>
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Scanning with AI...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Scan website with AI
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
