"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Loader2 } from "lucide-react";
import {
  KNOWLEDGE_FILE_ACCEPT,
  formatKnowledgeFileMaxSize,
  validateKnowledgeFile,
} from "@/lib/knowledge-file";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface KnowledgeFileUploadProps {
  chatbotId: string;
  disabled?: boolean;
}

export function KnowledgeFileUpload({
  chatbotId,
  disabled = false,
}: KnowledgeFileUploadProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();

  function openPicker() {
    if (disabled || pending) return;
    inputRef.current?.click();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateKnowledgeFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(
          `/api/chatbots/${chatbotId}/knowledge/import-file`,
          { method: "POST", body: formData }
        );
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
          data?: { imported: number; filename: string };
        };

        if (!response.ok || !payload.success || !payload.data) {
          throw new Error(payload.error ?? "Import failed");
        }

        toast.success(
          `Imported ${payload.data.imported} item${payload.data.imported === 1 ? "" : "s"} from ${payload.data.filename}`
        );
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Import failed");
      }
    });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Upload documents</CardTitle>
        <CardDescription>
          Add PDF, Word (.docx), TXT, or CSV files. Text is extracted and added
          to your knowledge base.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <input
          ref={inputRef}
          type="file"
          accept={KNOWLEDGE_FILE_ACCEPT}
          className="sr-only"
          onChange={handleFileChange}
          disabled={disabled || pending}
        />
        <Button
          type="button"
          variant="secondary"
          className="w-full sm:w-auto"
          onClick={openPicker}
          disabled={disabled || pending}
        >
          {pending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Importing…
            </>
          ) : (
            <>
              <FileUp className="mr-2 h-4 w-4" />
              Choose file
            </>
          )}
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">
          PDF, DOCX, TXT, CSV · up to {formatKnowledgeFileMaxSize()} per file
        </p>
      </CardContent>
    </Card>
  );
}
