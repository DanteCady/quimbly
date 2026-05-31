"use client";

import { useState, useTransition } from "react";
import { Building2, Loader2 } from "lucide-react";
import type { LeadCrmRow } from "@/components/dashboard/leads-crm";
import { LeadStatusBadge } from "@/components/dashboard/lead-status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  normalizeLeadStatus,
} from "@/lib/lead-crm";
import { toast } from "sonner";

interface LeadAgencyPanelProps {
  lead: LeadCrmRow;
  onUpdated?: (lead: LeadCrmRow) => void;
}

export function LeadAgencyPanel({ lead, onUpdated }: LeadAgencyPanelProps) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState(normalizeLeadStatus(lead.status));
  const [notes, setNotes] = useState(lead.notes ?? "");

  function saveCrm() {
    startTransition(async () => {
      try {
        const response = await fetch(`/api/leads/${lead.id}/crm`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            notes: notes.trim() || null,
          }),
        });
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
          data?: LeadCrmRow;
        };

        if (!response.ok || !payload.success || !payload.data) {
          throw new Error(payload.error ?? "Failed to save lead CRM data");
        }

        const updated: LeadCrmRow = {
          ...payload.data,
          chatbotName: lead.chatbotName,
          clientName: lead.clientName,
        };

        onUpdated?.(updated);
        toast.success("Lead pipeline updated");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to save lead CRM data"
        );
      }
    });
  }

  return (
    <div className="space-y-4 border-t p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Building2 className="h-4 w-4 text-primary" />
          Agency pipeline
        </p>
        <LeadStatusBadge status={status} />
      </div>

      {lead.clientName ? (
        <div className="text-sm">
          <p className="text-muted-foreground">Client</p>
          <p className="font-medium">{lead.clientName}</p>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor={`lead-status-${lead.id}`}>Status</Label>
        <Select
          value={status}
          onValueChange={(value) =>
            setStatus(normalizeLeadStatus(value))
          }
        >
          <SelectTrigger id={`lead-status-${lead.id}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LEAD_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {LEAD_STATUS_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`lead-notes-${lead.id}`}>Internal notes</Label>
        <Textarea
          id={`lead-notes-${lead.id}`}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={4}
          placeholder="Context for your team or client handoff..."
        />
      </div>

      <Button
        type="button"
        className="w-full"
        disabled={pending}
        onClick={saveCrm}
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          "Save pipeline"
        )}
      </Button>
    </div>
  );
}
