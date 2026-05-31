export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "won",
  "lost",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  won: "Won",
  lost: "Lost",
};

export const LEAD_STATUS_VARIANTS: Record<
  LeadStatus,
  "default" | "secondary" | "outline" | "success" | "warning"
> = {
  new: "default",
  contacted: "secondary",
  qualified: "outline",
  won: "success",
  lost: "warning",
};

export function normalizeLeadStatus(value: string | null | undefined): LeadStatus {
  if (value && LEAD_STATUSES.includes(value as LeadStatus)) {
    return value as LeadStatus;
  }
  return "new";
}
