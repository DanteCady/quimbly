import { getPlan } from "@/lib/plans";
import type { PlanId } from "@/types/database";

export class PlanLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PlanLimitError";
  }
}

export function enforceTemplateAccess(planId: PlanId): void {
  if (!getPlan(planId).templates) {
    throw new PlanLimitError("Your plan does not include bot templates.");
  }
}

export function enforceLicensingAccess(planId: PlanId): void {
  if (!getPlan(planId).licensing) {
    throw new PlanLimitError("Your plan does not include template licensing.");
  }
}

export function enforceClientWorkspaceAccess(planId: PlanId): void {
  if (!getPlan(planId).clientWorkspaces) {
    throw new PlanLimitError("Your plan does not include client workspaces.");
  }
}

export function enforceLeadCaptureAccess(planId: PlanId): void {
  if (!getPlan(planId).leadCapture) {
    throw new PlanLimitError("Lead capture requires a Pro plan or higher.");
  }
}
