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
import { LiveWebsiteSyncToggle } from "@/components/chatbot/live-website-sync-toggle";

type WebsiteAutoCaptureScope = "all" | "knowledge" | "description";

interface WebsiteAutoCaptureProps {
  chatbotId: string;
  websiteUrl?: string | null;
  /** What to extract: description only (Basics), knowledge only, or both. */
  scope?: WebsiteAutoCaptureScope;
  liveWebsiteSyncAllowed?: boolean;
  liveWebsiteSyncEnabled?: boolean;
  websiteKnowledgeSyncedAt?: string | null;
  onDescriptionCaptured?: (payload: {
    businessDescription: string;
    websiteUrl: string;
  }) => void;
}

export function WebsiteAutoCapture({
  chatbotId,
  websiteUrl: savedWebsiteUrl,
  scope = "all",
  liveWebsiteSyncAllowed = false,
  liveWebsiteSyncEnabled = false,
  websiteKnowledgeSyncedAt = null,
  onDescriptionCaptured,
}: WebsiteAutoCaptureProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [overrideUrl, setOverrideUrl] = useState<string | null>(null);
  const websiteUrl = overrideUrl ?? savedWebsiteUrl ?? "";
  const isFromBasics = Boolean(savedWebsiteUrl && overrideUrl === null);

  const title =
    scope === "description"
      ? "Auto-fill business description"
      : "Auto-capture from website";

  const description =
    scope === "description"
      ? "Scan your site and generate a factual business description from your public pages."
      : isFromBasics
        ? "Using the website URL from your Basics step."
        : "We scan your site and use AI to extract a business description and knowledge your bot can use.";

  function handleImport() {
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
            body: JSON.stringify({
              websiteUrl: websiteUrl.trim(),
              scope,
            }),
          }
        );

        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
          data?: {
            imported: number;
            pagesScanned: number;
            businessDescription?: string;
            websiteUrl?: string;
          };
        };

        if (!response.ok || !payload.success) {
          throw new Error(payload.error ?? "Import failed");
        }

        const data = payload.data;
        if (scope === "description") {
          toast.success("Business description generated from your website");
        } else if (data?.imported) {
          const parts = [`Imported ${data.imported} knowledge item(s)`];
          if (data.businessDescription) {
            parts.push("updated business description");
          }
          toast.success(`${parts.join(" and ")} from ${data.pagesScanned ?? 0} page(s)`);
        } else if (data?.businessDescription) {
          toast.success("Updated business description from your website");
        } else {
          toast.success(`Scanned ${data?.pagesScanned ?? 0} page(s)`);
        }

        if (data?.businessDescription && onDescriptionCaptured) {
          onDescriptionCaptured({
            businessDescription: data.businessDescription,
            websiteUrl: data.websiteUrl ?? websiteUrl.trim(),
          });
        }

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
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {scope !== "description" && (
          <LiveWebsiteSyncToggle
            chatbotId={chatbotId}
            enabled={liveWebsiteSyncEnabled}
            syncedAt={websiteKnowledgeSyncedAt}
            hasWebsiteUrl={Boolean(websiteUrl.trim())}
            allowed={liveWebsiteSyncAllowed}
          />
        )}
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor={`import-website-url-${scope}`}>Website URL</Label>
            <Input
              id={`import-website-url-${scope}`}
              type="url"
              placeholder="https://yourbusiness.com"
              value={websiteUrl}
              onChange={(e) => setOverrideUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleImport();
                }
              }}
              disabled={pending}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Scans your homepage plus key pages (about, services, FAQ, contact).
            Only public facts are extracted — nothing is invented.
          </p>
          <Button
            type="button"
            onClick={handleImport}
            disabled={pending || !websiteUrl.trim()}
          >
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Scanning with AI...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                {scope === "description"
                  ? "Generate description"
                  : "Scan website with AI"}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/** Knowledge step — full website import. */
export function WebsiteKnowledgeImport(
  props: Omit<WebsiteAutoCaptureProps, "scope">
) {
  return <WebsiteAutoCapture {...props} scope="all" />;
}
