"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const StripeSetupCardForm = dynamic(
  () =>
    import("@/components/dashboard/billing/stripe-setup-card-form").then(
      (mod) => mod.StripeSetupCardForm
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading secure form…
      </div>
    ),
  }
);

interface AddPaymentMethodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientSecret: string | null;
  onSuccess: () => void;
}

export function AddPaymentMethodDialog({
  open,
  onOpenChange,
  clientSecret,
  onSuccess,
}: AddPaymentMethodDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a card</DialogTitle>
          <DialogDescription>
            Saved cards are charged automatically for renewals and add-ons. You can set a
            default and a backup card.
          </DialogDescription>
        </DialogHeader>

        {clientSecret ? (
          <StripeSetupCardForm
            clientSecret={clientSecret}
            onSuccess={onSuccess}
            onCancel={() => onOpenChange(false)}
          />
        ) : (
          <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Preparing secure form…
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
