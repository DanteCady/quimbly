"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, LayoutTemplate, Plus } from "lucide-react";
import type { TemplatePickerItem } from "@/components/chatbot/template-card";
import { TemplateCard } from "@/components/chatbot/template-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface CreateFromTemplateProps {
  templates: TemplatePickerItem[];
  onBack: () => void;
}

export function CreateFromTemplate({
  templates,
  onBack,
}: CreateFromTemplateProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    templates[0]?.id ?? null
  );

  const selected = templates.find((template) => template.id === selectedId) ?? null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <div className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <LayoutTemplate className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-semibold">Create from template</h2>
        <p className="mt-2 text-muted-foreground">
          Pick a blueprint — we pre-fill knowledge, tone, and widget defaults so
          you can customize and publish faster.
        </p>
      </div>

      {templates.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No templates yet</CardTitle>
            <CardDescription>
              Build a reusable blueprint once, then deploy it across clients or
              niches without starting from scratch.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/templates/new">
                <Plus className="mr-2 h-4 w-4" />
                Create your first template
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid gap-4 sm:grid-cols-2">
            {templates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                compact
                selected={selectedId === template.id}
                onSelect={setSelectedId}
              />
            ))}
          </div>

          <div className="lg:sticky lg:top-6 lg:self-start">
            {selected ? (
              <TemplateCard template={selected} />
            ) : (
              <Card className="p-6 text-center text-sm text-muted-foreground">
                Select a template to preview and create a chatbot.
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
