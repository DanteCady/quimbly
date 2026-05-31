"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PreChatFormField } from "@/types/database";
import {
  DEFAULT_PRE_CHAT_FIELDS,
  normalizePreChatFields,
} from "@/lib/pre-chat-form";
import { savePreChatGateSettings } from "@/lib/actions/chatbot";
import { GrowthFeatureShell } from "@/components/chatbot/growth-feature-shell";
import { PreChatGateFields } from "@/components/chatbot/pre-chat-gate-editor";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface PreChatGrowthFormProps {
  chatbotId: string;
  title: string;
  description: string;
  fields: PreChatFormField[];
}

export function PreChatGrowthForm({
  chatbotId,
  title: initialTitle,
  description: initialDescription,
  fields: initialFields,
}: PreChatGrowthFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [fields, setFields] = useState(
    normalizePreChatFields(
      initialFields.length > 0 ? initialFields : DEFAULT_PRE_CHAT_FIELDS
    )
  );

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await savePreChatGateSettings(chatbotId, {
          enabled: true,
          title,
          description,
          fields,
        });
        toast.success("Pre-chat form saved");
        router.push(`/dashboard/chatbots/${chatbotId}/builder?step=3`);
        router.refresh();
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  return (
    <GrowthFeatureShell
      chatbotId={chatbotId}
      title="Pre-chat form"
      description="Collect visitor details before the first message is sent."
    >
      <form onSubmit={handleSave} className="space-y-6">
        <PreChatGateFields
          title={title}
          onTitleChange={setTitle}
          description={description}
          onDescriptionChange={setDescription}
          fields={fields}
          onFieldsChange={setFields}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save & return"}
        </Button>
      </form>
    </GrowthFeatureShell>
  );
}
