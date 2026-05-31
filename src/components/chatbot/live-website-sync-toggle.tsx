"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { saveLiveWebsiteSyncSettings } from "@/lib/actions/chatbot";
import {
  formatWebsiteSyncTime,
  LIVE_WEBSITE_SYNC_STALE_MS,
} from "@/lib/live-website-sync";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface LiveWebsiteSyncToggleProps {
  chatbotId: string;
  enabled: boolean;
  syncedAt?: string | null;
  hasWebsiteUrl: boolean;
  allowed: boolean;
}

export function LiveWebsiteSyncToggle({
  chatbotId,
  enabled,
  syncedAt,
  hasWebsiteUrl,
  allowed,
}: LiveWebsiteSyncToggleProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const staleHours = Math.round(LIVE_WEBSITE_SYNC_STALE_MS / (60 * 60 * 1000));
  const lastSync = formatWebsiteSyncTime(syncedAt);

  function handleToggle(checked: boolean) {
    if (!allowed || pending) return;

    startTransition(async () => {
      try {
        await saveLiveWebsiteSyncSettings(chatbotId, checked);
        toast.success(
          checked
            ? "Live website sync enabled"
            : "Live website sync turned off"
        );
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to update live website sync"
        );
      }
    });
  }

  if (!allowed) {
    return (
      <div className="rounded-lg border bg-muted/20 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Live website sync</p>
            <p className="text-sm text-muted-foreground">
              Pro+ refreshes your site content in chat when pages change.
            </p>
          </div>
          <Badge variant="secondary">Pro+</Badge>
        </div>
        <Link
          href="/dashboard/billing?upgrade=live-website-sync"
          className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
        >
          Upgrade to Pro
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-muted/20 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-primary" />
            <Label htmlFor="live_website_sync" className="text-sm font-medium">
              Live website sync
            </Label>
          </div>
          <p className="text-sm text-muted-foreground">
            Re-crawl your site in chat when content is older than {staleHours}{" "}
            hour{staleHours === 1 ? "" : "s"}. Requires a website URL and at
            least one prior import.
          </p>
          {lastSync ? (
            <p className="text-xs text-muted-foreground">Last synced: {lastSync}</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Run a website scan below to create the first sync snapshot.
            </p>
          )}
        </div>
        <Switch
          id="live_website_sync"
          checked={enabled}
          disabled={pending || !hasWebsiteUrl}
          onCheckedChange={handleToggle}
          aria-label="Toggle live website sync"
        />
      </div>
    </div>
  );
}
