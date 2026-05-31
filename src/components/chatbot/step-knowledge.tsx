"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { ChatbotKnowledgeItem } from "@/types/database";
import {
  addKnowledgeItem,
  deleteKnowledgeItem,
  reorderKnowledgeItems,
} from "@/lib/actions/chatbot";
import { KnowledgeFileUpload } from "@/components/chatbot/knowledge-file-upload";
import { WebsiteKnowledgeImport } from "@/components/chatbot/website-auto-capture";
import { PlanUpgradeCard } from "@/components/dashboard/plan-upgrade-card";
import { SortableList } from "@/components/ui/sortable-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface StepKnowledgeProps {
  chatbotId: string;
  items: ChatbotKnowledgeItem[];
  websiteUrl?: string | null;
  websiteImportAllowed: boolean;
  liveWebsiteSyncAllowed: boolean;
  liveWebsiteSyncEnabled: boolean;
  websiteKnowledgeSyncedAt?: string | null;
}

function sourceBadge(sourceType: ChatbotKnowledgeItem["source_type"]) {
  if (sourceType === "website") {
    return (
      <Badge variant="secondary" className="text-[10px]">
        From website
      </Badge>
    );
  }
  if (sourceType === "import") {
    return (
      <Badge variant="secondary" className="text-[10px]">
        From file
      </Badge>
    );
  }
  return null;
}

export function StepKnowledge({
  chatbotId,
  items,
  websiteUrl,
  websiteImportAllowed,
  liveWebsiteSyncAllowed,
  liveWebsiteSyncEnabled,
  websiteKnowledgeSyncedAt,
}: StepKnowledgeProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const itemKey = items.map((item) => item.id).join(",");
  const [orderState, setOrderState] = useState<{
    key: string;
    items: ChatbotKnowledgeItem[];
  }>(() => ({ key: itemKey, items }));

  if (orderState.key !== itemKey) {
    setOrderState({ key: itemKey, items });
  }

  const orderedItems = orderState.items;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    startTransition(async () => {
      try {
        await addKnowledgeItem(chatbotId, title, content);
        setTitle("");
        setContent("");
        toast.success("Knowledge item added");
        router.refresh();
      } catch {
        toast.error("Failed to add item");
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteKnowledgeItem(id, chatbotId);
      toast.success("Item removed");
      router.refresh();
    });
  }

  function handleReorder(nextItems: ChatbotKnowledgeItem[]) {
    setOrderState({ key: itemKey, items: nextItems });
    startTransition(async () => {
      try {
        await reorderKnowledgeItems(
          chatbotId,
          nextItems.map((item) => item.id)
        );
      } catch {
        setOrderState({ key: itemKey, items });
        toast.error("Failed to save order");
      }
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
      <div className="space-y-6">
        {websiteImportAllowed ? (
          <WebsiteKnowledgeImport
            chatbotId={chatbotId}
            websiteUrl={websiteUrl}
            liveWebsiteSyncAllowed={liveWebsiteSyncAllowed}
            liveWebsiteSyncEnabled={liveWebsiteSyncEnabled}
            websiteKnowledgeSyncedAt={websiteKnowledgeSyncedAt}
          />
        ) : (
          <PlanUpgradeCard
            title="Auto-capture from website (Pro)"
            description="Scan your site with AI and import knowledge automatically."
          />
        )}

        <KnowledgeFileUpload chatbotId={chatbotId} disabled={pending} />

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Add manually</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="e.g. Business hours"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  rows={4}
                  placeholder="Information your chatbot should know..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary" disabled={pending}>
                Add knowledge item
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-6 lg:sticky lg:top-6 lg:max-h-[calc(100vh-7rem)]">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card">
          <div className="shrink-0 border-b px-4 py-3">
            <p className="text-sm font-medium">Your knowledge</p>
            <p className="text-sm text-muted-foreground">
              Drag items to set priority—the bot prefers content higher in the
              list.
            </p>
            {orderedItems.length > 0 ? (
              <p className="mt-1 text-xs text-muted-foreground">
                {orderedItems.length} item{orderedItems.length === 1 ? "" : "s"}
              </p>
            ) : null}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {orderedItems.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No knowledge yet. Scan your website, upload a file, or add items
                manually.
              </p>
            ) : (
              <SortableList
                items={orderedItems}
                onReorder={handleReorder}
                disabled={pending}
                renderItem={(item) => (
                  <Card>
                    <CardContent className="flex items-start justify-between gap-4 p-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{item.title}</p>
                          {sourceBadge(item.source_type)}
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {item.content}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={() => handleDelete(item.id)}
                        disabled={pending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </CardContent>
                  </Card>
                )}
              />
            )}
          </div>
        </div>

        <Button
          className="shrink-0"
          onClick={() =>
            router.push(`/dashboard/chatbots/${chatbotId}/builder?step=3`)
          }
        >
          Continue to Appearance
        </Button>
      </div>
    </div>
  );
}
