"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "./platform-tour.css";
import { completePlatformTour } from "@/lib/actions/profile";
import { getDashboardTourSteps } from "@/lib/dashboard-tour-steps";

interface PlatformTourProps {
  active: boolean;
  planName: string;
  leadCapture: boolean;
}

export function PlatformTour({
  active,
  planName,
  leadCapture,
}: PlatformTourProps) {
  const pathname = usePathname();
  const startedRef = useRef(false);
  const completingRef = useRef(false);

  useEffect(() => {
    if (!active || pathname !== "/dashboard" || startedRef.current) return;

    const steps = getDashboardTourSteps(planName, leadCapture);

    const markComplete = async () => {
      if (completingRef.current) return;
      completingRef.current = true;
      try {
        await completePlatformTour();
      } catch {
        completingRef.current = false;
      }
    };

    const timer = window.setTimeout(() => {
      const availableSteps = steps.filter((step) => {
        if (!step.element || typeof step.element !== "string") return true;
        return !!document.querySelector(step.element);
      });

      if (availableSteps.length === 0) {
        void markComplete();
        return;
      }

      startedRef.current = true;

      const driverObj = driver({
        steps: availableSteps,
        showProgress: true,
        progressText: "{{current}} of {{total}}",
        nextBtnText: "Next",
        prevBtnText: "Back",
        doneBtnText: "Finish",
        popoverClass: "quimbly-tour-popover",
        smoothScroll: true,
        allowClose: true,
        overlayColor: "#050508",
        overlayOpacity: 0.78,
        stagePadding: 10,
        stageRadius: 12,
        popoverOffset: 14,
        onPopoverRender: (popover) => {
          if (!popover.wrapper.querySelector(".quimbly-tour-accent")) {
            const accent = document.createElement("div");
            accent.className = "quimbly-tour-accent";
            popover.wrapper.insertBefore(accent, popover.wrapper.firstChild);
          }

          const title = popover.wrapper.querySelector(".driver-popover-title");
          const description = popover.wrapper.querySelector(
            ".driver-popover-description"
          );
          if (
            title &&
            description &&
            !popover.wrapper.querySelector(".quimbly-tour-body")
          ) {
            const body = document.createElement("div");
            body.className = "quimbly-tour-body";
            body.appendChild(title);
            body.appendChild(description);
            const footer = popover.wrapper.querySelector(".driver-popover-footer");
            if (footer) popover.wrapper.insertBefore(body, footer);
          }
        },
        onDestroyed: () => {
          void markComplete();
        },
      });

      driverObj.drive();
    }, 600);

    return () => window.clearTimeout(timer);
  }, [active, pathname, planName, leadCapture]);

  return null;
}
