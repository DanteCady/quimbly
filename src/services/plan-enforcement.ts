import { resolvePlan, type PlanContext } from "@/lib/plans";

export class PlanLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PlanLimitError";
  }
}

export function enforceTemplateAccess(context: PlanContext): void {
  if (!resolvePlan(context).templates) {
    throw new PlanLimitError("Your plan does not include bot templates.");
  }
}

export function enforceLicensingAccess(context: PlanContext): void {
  if (!resolvePlan(context).licensing) {
    throw new PlanLimitError("Your plan does not include template distribution.");
  }
}

export function enforceClientWorkspaceAccess(context: PlanContext): void {
  if (!resolvePlan(context).clientWorkspaces) {
    throw new PlanLimitError("Your plan does not include client workspaces.");
  }
}

export function enforceLeadCaptureAccess(context: PlanContext): void {
  if (!resolvePlan(context).leadCapture) {
    throw new PlanLimitError("Lead capture requires a Pro plan or higher.");
  }
}

export function enforceAdvancedLeadToolsAccess(context: PlanContext): void {
  if (!resolvePlan(context).advancedLeadTools) {
    throw new PlanLimitError("Advanced lead tools require an Agency plan.");
  }
}

export function enforceVisualBuilderAccess(context: PlanContext): void {
  if (!resolvePlan(context).visualBuilder) {
    throw new PlanLimitError(
      "The visual template builder requires a Creator plan or higher."
    );
  }
}
