"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  createStarterKnowledgeItem,
  type TemplateStarterKnowledgeItem,
} from "@/lib/template-knowledge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TemplateKnowledgeFieldsProps {
  items: TemplateStarterKnowledgeItem[];
  onChange: (items: TemplateStarterKnowledgeItem[]) => void;
}

export function TemplateKnowledgeFields({
  items,
  onChange,
}: TemplateKnowledgeFieldsProps) {
  function updateItem(id: string, patch: Partial<TemplateStarterKnowledgeItem>) {
    onChange(
      items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  function removeItem(id: string) {
    onChange(items.filter((item) => item.id !== id));
  }

  function addItem() {
    onChange([...items, createStarterKnowledgeItem()]);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Starter knowledge</CardTitle>
          <CardDescription>
            FAQs and answers copied into every chatbot deployed from this
            template. You can edit them later in the builder.
          </CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addItem}>
          <Plus className="mr-2 h-4 w-4" />
          Add item
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed bg-muted/20 p-8 text-center">
            <p className="text-sm font-medium">No starter knowledge yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add common questions and answers so new bots ship with content on
              day one.
            </p>
            <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={addItem}>
              <Plus className="mr-2 h-4 w-4" />
              Add first item
            </Button>
          </div>
        ) : (
          items.map((item, index) => (
            <div key={item.id} className="rounded-lg border p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-medium">Item {index + 1}</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove knowledge item"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor={`k-title-${item.id}`}>Title / question</Label>
                  <Input
                    id={`k-title-${item.id}`}
                    value={item.title}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder="What are your hours?"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`k-content-${item.id}`}>Answer</Label>
                  <Textarea
                    id={`k-content-${item.id}`}
                    value={item.content}
                    rows={4}
                    onChange={(e) => updateItem(item.id, { content: e.target.value })}
                    placeholder="We're open Monday–Friday, 9am–5pm."
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
