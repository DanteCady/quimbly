"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, Plus, ShieldCheck, Star, Trash2 } from "lucide-react";
import { AddPaymentMethodDialog } from "@/components/dashboard/billing/add-payment-method-dialog";
import {
  beginAddPaymentMethod,
  finalizeAddedPaymentMethod,
  removeBillingPaymentMethod,
  setBillingBackupPaymentMethod,
  setBillingDefaultPaymentMethod,
} from "@/lib/actions/billing";
import type { BillingPaymentMethodsSnapshot } from "@/lib/billing-payment-methods";
import { formatCardExpiry } from "@/lib/billing-payment-methods";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface BillingPaymentMethodsProps {
  snapshot: BillingPaymentMethodsSnapshot | null;
  isDemo: boolean;
  canManage: boolean;
}

export function BillingPaymentMethods({
  snapshot,
  isDemo,
  canManage,
}: BillingPaymentMethodsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [addOpen, setAddOpen] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const methods = snapshot?.methods ?? [];

  function openAddCard() {
    setAddOpen(true);
    setClientSecret(null);
    startTransition(async () => {
      try {
        const result = await beginAddPaymentMethod();
        setClientSecret(result.clientSecret);
      } catch (error) {
        setAddOpen(false);
        toast.error(
          error instanceof Error ? error.message : "Could not start card setup."
        );
      }
    });
  }

  function runAction(
    action: () => Promise<void>,
    successMessage: string
  ) {
    startTransition(async () => {
      try {
        await action();
        toast.success(successMessage);
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Something went wrong.");
      }
    });
  }

  return (
    <>
      <Card className="gradient-card border-q-purple/15">
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CreditCard className="h-4 w-4 text-primary" />
              Payment methods
            </CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Your default card is charged on renewal. If it fails, Stripe can retry your
              backup card automatically.
            </p>
          </div>
          {canManage && !isDemo ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={openAddCard}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add card
            </Button>
          ) : null}
        </CardHeader>

        <CardContent className="space-y-3">
          {isDemo ? (
            <p className="text-sm text-muted-foreground">
              Demo account — payment methods are not stored in Stripe.
            </p>
          ) : methods.length === 0 ? (
            <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-6 text-center">
              <ShieldCheck className="mx-auto h-8 w-8 text-q-purple/70" />
              <p className="mt-3 text-sm font-medium">No cards on file</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add a default card so renewals and add-ons can charge automatically.
              </p>
              {canManage ? (
                <Button
                  type="button"
                  className="mt-4"
                  variant="outline"
                  disabled={pending}
                  onClick={openAddCard}
                >
                  Add your first card
                </Button>
              ) : null}
            </div>
          ) : (
            methods.map((method) => (
              <div
                key={method.id}
                className="flex flex-col gap-3 rounded-lg border bg-muted/15 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-md bg-primary/10 p-2">
                    <CreditCard className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">
                        {method.brand} •••• {method.last4}
                      </p>
                      {method.role === "default" ? (
                        <Badge className="bg-emerald-600 hover:bg-emerald-600">Default</Badge>
                      ) : null}
                      {method.role === "backup" ? (
                        <Badge variant="secondary">Backup</Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Expires {formatCardExpiry(method.expMonth, method.expYear)}
                    </p>
                  </div>
                </div>

                {canManage ? (
                  <div className="flex flex-wrap gap-2">
                    {method.role !== "default" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pending}
                        onClick={() =>
                          runAction(
                            () => setBillingDefaultPaymentMethod(method.id),
                            "Default card updated"
                          )
                        }
                      >
                        <Star className="mr-1.5 h-3.5 w-3.5" />
                        Make default
                      </Button>
                    ) : null}
                    {method.role !== "default" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={pending}
                        onClick={() =>
                          runAction(
                            () => setBillingBackupPaymentMethod(method.id),
                            "Backup card updated"
                          )
                        }
                      >
                        {method.role === "backup" ? "Backup" : "Set backup"}
                      </Button>
                    ) : null}
                    {method.role !== "default" ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={pending}
                        onClick={() =>
                          runAction(
                            () => removeBillingPaymentMethod(method.id),
                            "Card removed"
                          )
                        }
                      >
                        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                        Remove
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))
          )}

          {canManage && methods.length > 0 && !snapshot?.backupPaymentMethodId ? (
            <p className="text-xs text-muted-foreground">
              Tip: set a backup card so Stripe can retry billing if your default card fails.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <AddPaymentMethodDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        clientSecret={clientSecret}
        onSuccess={() => {
          setAddOpen(false);
          startTransition(async () => {
            try {
              await finalizeAddedPaymentMethod();
              toast.success("Card saved");
              router.refresh();
            } catch (error) {
              toast.error(
                error instanceof Error ? error.message : "Card saved, but refresh failed."
              );
              router.refresh();
            }
          });
        }}
      />
    </>
  );
}
