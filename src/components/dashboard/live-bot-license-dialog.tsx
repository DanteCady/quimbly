"use client";

import { useTransition } from "react";
import { Bot, Loader2 } from "lucide-react";
import { publishChatbot } from "@/lib/actions/chatbot";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface LiveBotLicenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chatbotId: string;
  chatbotName: string;
  licensePrice: number;
  onPublished?: () => void;
}

export function LiveBotLicenseDialog({
  open,
  onOpenChange,
  chatbotId,
  chatbotName,
  licensePrice,
  onPublished,
}: LiveBotLicenseDialogProps) {
  const [pending, startTransition] = useTransition();

  function handlePurchaseAndPublish() {
    startTransition(async () => {
      try {
        await publishChatbot(chatbotId, { purchaseLicense: true });
        toast.success(`${chatbotName} is now live`);
        onOpenChange(false);
        onPublished?.();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to add license and publish"
        );
      }
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            Add a live bot license
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                Your Agency plan includes <strong className="text-foreground">5 live chatbots</strong>.
                Publishing <strong className="text-foreground">{chatbotName}</strong> needs an
                additional license.
              </p>
              <p>
                Each extra live bot is{" "}
                <strong className="text-foreground">${licensePrice}/month</strong>, billed on your
                existing subscription. Draft chatbots are unlimited.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <Button disabled={pending} onClick={handlePurchaseAndPublish}>
            {pending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Adding license...
              </>
            ) : (
              `Add license & publish ($${licensePrice}/mo)`
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function isLiveBotLicenseError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "LiveBotLicenseRequiredError" ||
      error.message.toLowerCase().includes("live chatbot license"))
  );
}

export function extractLicensePrice(error: unknown, fallback = 39): number {
  if (
    error instanceof Error &&
    "licensePrice" in error &&
    typeof (error as { licensePrice: unknown }).licensePrice === "number"
  ) {
    return (error as { licensePrice: number }).licensePrice;
  }
  return fallback;
}
