import { Badge } from "@/components/ui/badge";
import {
  LEAD_STATUS_LABELS,
  LEAD_STATUS_VARIANTS,
  normalizeLeadStatus,
  type LeadStatus,
} from "@/lib/lead-crm";

export function LeadStatusBadge({ status }: { status: string | null | undefined }) {
  const normalized = normalizeLeadStatus(status);
  return (
    <Badge variant={LEAD_STATUS_VARIANTS[normalized]}>
      {LEAD_STATUS_LABELS[normalized]}
    </Badge>
  );
}

export function leadStatusLabel(status: LeadStatus): string {
  return LEAD_STATUS_LABELS[status];
}
