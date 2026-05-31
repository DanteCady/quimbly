"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { CHATBOT_LOGO_MAX_BYTES, validateChatbotLogoFile } from "@/lib/chatbot-logo";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface ChatbotLogoUploadProps {
  chatbotId: string;
  logoUrl?: string | null;
  primaryColor: string;
  avatarText: string;
  onLogoChange: (logoUrl: string | null) => void;
  disabled?: boolean;
}

function formatMaxSize() {
  return `${Math.round(CHATBOT_LOGO_MAX_BYTES / (1024 * 1024))}MB`;
}

export function ChatbotLogoUpload({
  chatbotId,
  logoUrl,
  primaryColor,
  avatarText,
  onLogoChange,
  disabled = false,
}: ChatbotLogoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [previewUrl, setPreviewUrl] = useState<string | null>(logoUrl ?? null);

  function openPicker() {
    if (disabled) return;
    inputRef.current?.click();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateChatbotLogoFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(`/api/chatbots/${chatbotId}/logo`, {
          method: "POST",
          body: formData,
        });
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
          data?: { logo_url: string };
        };

        if (!response.ok || !payload.success || !payload.data?.logo_url) {
          throw new Error(payload.error ?? "Upload failed");
        }

        setPreviewUrl(payload.data.logo_url);
        onLogoChange(payload.data.logo_url);
        toast.success("Logo uploaded");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Upload failed");
      }
    });
  }

  function handleRemove() {
    startTransition(async () => {
      try {
        const response = await fetch(`/api/chatbots/${chatbotId}/logo`, {
          method: "DELETE",
        });
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
        };

        if (!response.ok || !payload.success) {
          throw new Error(payload.error ?? "Failed to remove logo");
        }

        setPreviewUrl(null);
        onLogoChange(null);
        toast.success("Logo removed");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Failed to remove logo");
      }
    });
  }

  return (
    <div className="space-y-3">
      <div>
        <Label>Widget logo</Label>
        <p className="text-sm text-muted-foreground">
          Shown in the chat header and launcher with a chat badge on the bubble.
          JPG, PNG, WebP, GIF, or SVG up to {formatMaxSize()}.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="relative shrink-0">
          <div
            className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full p-0.5 text-sm font-bold text-white shadow-md"
            style={{ backgroundColor: primaryColor }}
          >
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Chatbot logo"
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <span
                className="flex h-full w-full items-center justify-center rounded-full"
                style={{ backgroundColor: primaryColor, color: "#fff" }}
              >
                {avatarText}
              </span>
            )}
          </div>
          {previewUrl ? (
            <span
              className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-white shadow-sm"
              style={{ backgroundColor: primaryColor }}
              aria-hidden
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8l-5 4V6a2 2 0 0 1 2-2z" />
              </svg>
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || disabled}
            onClick={openPicker}
          >
            {pending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="mr-2 h-4 w-4" />
            )}
            {previewUrl ? "Replace logo" : "Upload logo"}
          </Button>
          {previewUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending || disabled}
              onClick={handleRemove}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Remove
            </Button>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
