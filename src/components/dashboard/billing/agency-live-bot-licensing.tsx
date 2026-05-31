"use client";

import { useState, useTransition } from "react";
import { Bot, Minus, Plus } from "lucide-react";
import { updateLiveChatbotLicenses } from "@/lib/actions/billing";
import type { LiveChatbotCapacity } from "@/lib/live-chatbot-licensing";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";

interface AgencyLiveBotLicensingProps {
  capacity: LiveChatbotCapacity;
  licensePrice: number;
  baseMonthly: number;
  isDemo: boolean;
}

export function AgencyLiveBotLicensing({
  capacity,
  licensePrice,
  baseMonthly,
  isDemo,
}: AgencyLiveBotLicensingProps) {
  const [pending, startTransition] = useTransition();
  const [licensed, setLicensed] = useState(capacity.licensed);

  const usedIncluded = Math.min(capacity.liveCount, capacity.included);
  const percent = Math.min(
    100,
    Math.round((capacity.liveCount / Math.max(capacity.capacity, 1)) * 100)
  );
  const estimatedTotal = baseMonthly + licensed * licensePrice;

  function adjustLicenses(next: number) {
    if (next < 0) return;
    startTransition(async () => {
      try {
        const result = await updateLiveChatbotLicenses(next);
        setLicensed(result.licensed);
        toast.success(
          result.demo
            ? "Demo account — license count updated locally"
            : `Live bot licenses updated to ${result.licensed}`
        );
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to update licenses"
        );
      }
    });
  }

  return (
    <Card className="gradient-card border-q-purple/15">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Bot className="h-4 w-4 text-primary" />
          Live chatbot licenses
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-bold">
              {capacity.liveCount}
              <span className="text-base font-normal text-muted-foreground">
                {" "}
                / {formatNumber(capacity.capacity)} live slots
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              {usedIncluded} of {capacity.included} included
            </p>
          </div>
          <Progress value={percent} className="mt-3 h-2" />
          <p className="mt-2 text-xs text-muted-foreground">
            {capacity.included} live chatbots included ·{" "}
            {licensed > 0
              ? `${licensed} additional @ $${licensePrice}/mo`
              : `+$${licensePrice}/mo for each live bot after ${capacity.included}`}
          </p>
        </div>

        <div className="flex items-center justify-between rounded-lg border bg-muted/20 px-4 py-3">
          <div>
            <p className="text-sm font-medium">Licensed live bots</p>
            <p className="text-xs text-muted-foreground">
              Unused licenses stay available for the next publish.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={pending || licensed === 0}
              onClick={() => adjustLicenses(licensed - 1)}
              aria-label="Remove one license"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-8 text-center text-sm font-semibold">{licensed}</span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              disabled={pending}
              onClick={() => adjustLicenses(licensed + 1)}
              aria-label="Add one license"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Estimated subscription:{" "}
          <span className="font-medium text-foreground">
            ${estimatedTotal}/mo
          </span>{" "}
          (${baseMonthly} base
          {licensed > 0 ? ` + $${licensed * licensePrice} licenses` : ""})
        </p>

        {isDemo ? (
          <p className="text-xs text-muted-foreground">
            Demo account — license changes are not sent to Stripe.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
