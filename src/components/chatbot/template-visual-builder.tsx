"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { BotTemplate } from "@/types/database";
import { updateTemplateBuilderLayout } from "@/lib/actions/template";
import {
  enabledTemplateBlocks,
  normalizeTemplateLayout,
  type TemplateBlock,
} from "@/lib/template-builder";
import { SortableList } from "@/components/ui/sortable-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

interface TemplateVisualBuilderProps {
  template: BotTemplate;
}

export function TemplateVisualBuilder({ template }: TemplateVisualBuilderProps) {
  const [pending, startTransition] = useTransition();
  const [layout, setLayout] = useState<TemplateBlock[]>(
    normalizeTemplateLayout(template.builder_layout)
  );

  function toggleBlock(id: string, enabled: boolean) {
    setLayout((current) =>
      current.map((block) =>
        block.id === id && !block.required ? { ...block, enabled } : block
      )
    );
  }

  function handleSave() {
    startTransition(async () => {
      try {
        await updateTemplateBuilderLayout(template.id, layout);
        toast.success("Template layout saved");
      } catch {
        toast.error("Failed to save layout");
      }
    });
  }

  const activeBlocks = enabledTemplateBlocks(layout);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/dashboard/templates/${template.id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to template
          </Link>
        </Button>
        <Button onClick={handleSave} disabled={pending}>
          {pending ? "Saving..." : "Save layout"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Card>
          <CardHeader>
            <CardTitle>Template flow</CardTitle>
            <CardDescription>
              Drag blocks to define the setup order you or your clients follow.
              Optional blocks can be toggled off for simpler deployments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SortableList
              items={layout}
              onReorder={setLayout}
              disabled={pending}
              renderItem={(block) => (
                <div className="rounded-xl border bg-card p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{block.label}</p>
                        {block.required && (
                          <Badge variant="secondary" className="text-[10px]">
                            Required
                          </Badge>
                        )}
                        {!block.enabled && !block.required && (
                          <Badge variant="outline" className="text-[10px]">
                            Disabled
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {block.description}
                      </p>
                    </div>
                    {!block.required && (
                      <Switch
                        checked={block.enabled}
                        onCheckedChange={(enabled) => toggleBlock(block.id, enabled)}
                        aria-label={`Toggle ${block.label}`}
                      />
                    )}
                  </div>
                </div>
              )}
            />
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Preview</CardTitle>
            <CardDescription>
              {activeBlocks.length} steps in this template
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {activeBlocks.map((block, index) => (
                <li key={block.id} className="flex gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium">{block.label}</p>
                    <p className="text-muted-foreground">{block.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
