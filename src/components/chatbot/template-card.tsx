"use client";

import Link from "next/link";
import { useTransition } from "react";
import { BookOpen, Loader2, Rocket } from "lucide-react";
import { createChatbotFromTemplate } from "@/lib/actions/template";
import { normalizeStarterKnowledge } from "@/lib/template-knowledge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface TemplatePickerItem {
  id: string;
  name: string;
  description: string | null;
  niche: string | null;
  status: "draft" | "published";
  default_primary_color: string;
  starter_knowledge: unknown;
  default_welcome_message: string;
}

interface TemplateCardProps {
  template: TemplatePickerItem;
  compact?: boolean;
  onSelect?: (templateId: string) => void;
  selected?: boolean;
}

export function TemplateCard({
  template,
  compact = false,
  onSelect,
  selected = false,
}: TemplateCardProps) {
  const [pending, startTransition] = useTransition();
  const knowledgeCount = normalizeStarterKnowledge(template.starter_knowledge).length;

  function handleCreate() {
    startTransition(async () => {
      try {
        await createChatbotFromTemplate(template.id);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to create chatbot"
        );
      }
    });
  }

  return (
    <Card
      className={cn(
        "flex flex-col overflow-hidden transition hover:shadow-md",
        selected && "border-primary ring-1 ring-primary/20",
        onSelect && "cursor-pointer"
      )}
      onClick={onSelect ? () => onSelect(template.id) : undefined}
    >
      <div className="h-1.5" style={{ backgroundColor: template.default_primary_color }} />
      <CardHeader className={compact ? "pb-3" : undefined}>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{template.name}</CardTitle>
          <Badge variant={template.status === "published" ? "success" : "secondary"}>
            {template.status}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2">
          {template.description ??
            template.default_welcome_message ??
            "Reusable chatbot blueprint"}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-3 text-sm">
        {template.niche ? (
          <Badge variant="outline" className="font-normal">
            {template.niche}
          </Badge>
        ) : null}
        <div className="flex items-center gap-2 text-muted-foreground">
          <BookOpen className="h-4 w-4 shrink-0" />
          <span>
            {knowledgeCount} starter knowledge item{knowledgeCount === 1 ? "" : "s"}
          </span>
        </div>
      </CardContent>
      {!compact ? (
        <CardFooter className="flex flex-wrap gap-2 border-t bg-muted/10 pt-4">
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <Link href={`/dashboard/templates/${template.id}/edit`}>Edit template</Link>
          </Button>
          <Button size="sm" className="flex-1" disabled={pending} onClick={handleCreate}>
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Rocket className="mr-2 h-4 w-4" />
                Create bot
              </>
            )}
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
