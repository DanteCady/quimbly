"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { ChatbotKnowledgeItem } from "@/types/database";
import {
  addKnowledgeItem,
  deleteKnowledgeItem,
  reorderKnowledgeItems,
} from "@/lib/actions/chatbot";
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
  const [orderedItems, setOrderedItems] = useState(items);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    setOrderedItems(items);
  }, [items]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    startTransition(async () => {
      try {
        await addKnowledgeItem(chatbotId, title, content);
        setTitle("");
        setContent("");
        toast.success("Knowledge item added");
      } catch {
        toast.error("Failed to add item");
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteKnowledgeItem(id, chatbotId);
      toast.success("Item removed");
    });
  }

  function handleReorder(nextItems: ChatbotKnowledgeItem[]) {
    setOrderedItems(nextItems);
    startTransition(async () => {
      try {
        await reorderKnowledgeItems(
          chatbotId,
          nextItems.map((item) => item.id)
        );
      } catch {
        setOrderedItems(items);
        toast.error("Failed to save order");
      }
    });
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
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

      {orderedItems.length > 0 && (
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium">Your knowledge</p>
            <p className="text-sm text-muted-foreground">
              Drag items to set priority—the bot prefers content higher in the list.
            </p>
          </div>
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
                      {item.source_type === "website" && (
                        <Badge variant="secondary" className="text-[10px]">
                          From website
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {item.content}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(item.id)}
                    disabled={pending}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </CardContent>
              </Card>
            )}
          />
        </div>
      )}

      <Button
        onClick={() =>
          router.push(`/dashboard/chatbots/${chatbotId}/builder?step=3`)
        }
      >
        Continue to Appearance
      </Button>
    </div>
  );
}
