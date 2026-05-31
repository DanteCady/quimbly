"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { PreChatFieldType, PreChatFormField } from "@/types/database";
import { DEFAULT_PRE_CHAT_FIELDS } from "@/lib/pre-chat-form";
import { SortableList } from "@/components/ui/sortable-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const FIELD_TYPES: { value: PreChatFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "textarea", label: "Long text" },
];

const MAPS_TO = [
  { value: "none", label: "Custom field" },
  { value: "name", label: "Name" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "message", label: "Message" },
] as const;

interface PreChatGateEditorProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  title: string;
  onTitleChange: (title: string) => void;
  description: string;
  onDescriptionChange: (description: string) => void;
  fields: PreChatFormField[];
  onFieldsChange: (fields: PreChatFormField[]) => void;
}

function newField(): PreChatFormField {
  return {
    id: crypto.randomUUID(),
    label: "Custom field",
    type: "text",
    required: false,
    placeholder: "",
    mapsTo: null,
  };
}

function PreChatFieldCard({
  field,
  onUpdate,
  onRemove,
  canRemove,
}: {
  field: PreChatFormField;
  onUpdate: (patch: Partial<PreChatFormField>) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  return (
    <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs">Label</Label>
          <Input
            value={field.label}
            onChange={(e) => onUpdate({ label: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs">Type</Label>
          <Select
            value={field.type}
            onValueChange={(value) => onUpdate({ type: value as PreChatFieldType })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FIELD_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-xs">Placeholder</Label>
          <Input
            value={field.placeholder ?? ""}
            onChange={(e) => onUpdate({ placeholder: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs">Maps to</Label>
          <Select
            value={field.mapsTo ?? "none"}
            onValueChange={(value) =>
              onUpdate({
                mapsTo:
                  value === "none" ? null : (value as PreChatFormField["mapsTo"]),
              })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MAPS_TO.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Switch
            checked={field.required}
            onCheckedChange={(required) => onUpdate({ required })}
          />
          <span className="text-sm text-muted-foreground">Required</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onRemove}
          disabled={!canRemove}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>
    </div>
  );
}

interface PreChatGateFieldsProps {
  title: string;
  onTitleChange: (title: string) => void;
  description: string;
  onDescriptionChange: (description: string) => void;
  fields: PreChatFormField[];
  onFieldsChange: (fields: PreChatFormField[]) => void;
}

export function PreChatGateFields({
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  fields,
  onFieldsChange,
}: PreChatGateFieldsProps) {
  function updateField(id: string, patch: Partial<PreChatFormField>) {
    onFieldsChange(
      fields.map((field) => (field.id === id ? { ...field, ...patch } : field))
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="pre_chat_gate_title">Form title</Label>
        <Input
          id="pre_chat_gate_title"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Before we chat"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="pre_chat_gate_description">Description</Label>
        <Textarea
          id="pre_chat_gate_description"
          rows={2}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Share a few details so we can help you faster."
        />
      </div>

      <div className="space-y-3">
        <div>
          <Label>Form fields</Label>
          <p className="text-sm text-muted-foreground">
            Drag fields to change the order visitors see them in.
          </p>
        </div>
        <SortableList
          items={fields}
          onReorder={onFieldsChange}
          renderItem={(field) => (
            <PreChatFieldCard
              field={field}
              onUpdate={(patch) => updateField(field.id, patch)}
              onRemove={() =>
                onFieldsChange(fields.filter((item) => item.id !== field.id))
              }
              canRemove={fields.length > 1}
            />
          )}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onFieldsChange([...fields, newField()])}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add field
        </Button>
      </div>
    </div>
  );
}

/** @deprecated Use PreChatGateFields with a parent toggle row */
export function PreChatGateEditor({
  enabled,
  onEnabledChange,
  title,
  onTitleChange,
  description,
  onDescriptionChange,
  fields,
  onFieldsChange,
}: PreChatGateEditorProps) {
  function handleToggle(enabledNext: boolean) {
    onEnabledChange(enabledNext);
    if (enabledNext && fields.length === 0) {
      onFieldsChange(DEFAULT_PRE_CHAT_FIELDS);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Label htmlFor="pre_chat_gate">Pre-chat lead form</Label>
          <p className="text-sm text-muted-foreground">
            Visitors complete a form before chatting with your bot.
          </p>
        </div>
        <Switch
          id="pre_chat_gate"
          checked={enabled}
          onCheckedChange={handleToggle}
          className="shrink-0"
        />
      </div>

      {enabled ? (
        <PreChatGateFields
          title={title}
          onTitleChange={onTitleChange}
          description={description}
          onDescriptionChange={onDescriptionChange}
          fields={fields}
          onFieldsChange={onFieldsChange}
        />
      ) : null}
    </div>
  );
}
