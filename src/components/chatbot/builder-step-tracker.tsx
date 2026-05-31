"use client";

import { useEffect, useRef } from "react";
import { trackClientEvent } from "@/lib/telemetry/client";
import { TelemetryEvents } from "@/lib/telemetry/events";

interface BuilderStepTrackerProps {
  chatbotId: string;
  step: number;
  stepName: string;
}

export function BuilderStepTracker({
  chatbotId,
  step,
  stepName,
}: BuilderStepTrackerProps) {
  const lastTracked = useRef<string | null>(null);

  useEffect(() => {
    const key = `${chatbotId}:${step}`;
    if (lastTracked.current === key) return;
    lastTracked.current = key;

    void trackClientEvent({
      name: TelemetryEvents.builder_step_viewed,
      chatbotId,
      properties: { step, step_name: stepName },
    });
  }, [chatbotId, step, stepName]);

  return null;
}
