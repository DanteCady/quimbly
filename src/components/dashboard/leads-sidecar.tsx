"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Building2,
  Loader2,
  Mail,
  MessageSquare,
  Sparkles,
  Target,
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import type { LeadCrmRow } from "@/components/dashboard/leads-crm";
import { LeadActionsMenu } from "@/components/dashboard/lead-actions-menu";
import { LeadAgencyPanel } from "@/components/dashboard/lead-agency-panel";
import { LeadStatusBadge } from "@/components/dashboard/lead-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface LeadsSidecarProps {
  lead: LeadCrmRow | null;
  chatbotName: string;
  advancedLeadTools?: boolean;
  onDeleted?: () => void;
  onUpdated?: (lead: LeadCrmRow) => void;
}

type LeadAiAction = "draft_email" | "suggest_next_step" | "client_handoff";

function sourceLabel(source: string) {
  if (source === "pre_chat_gate") return "Pre-chat gate";
  if (source === "widget") return "Widget";
  return source;
}

export function LeadsSidecar({
  lead,
  chatbotName,
  advancedLeadTools = false,
  onDeleted,
  onUpdated,
}: LeadsSidecarProps) {
  const [pending, startTransition] = useTransition();
  const [activeAction, setActiveAction] = useState<LeadAiAction | null>(null);
  const [aiOutput, setAiOutput] = useState("");

  function runAction(action: LeadAiAction) {
    if (!lead) return;

    setActiveAction(action);
    startTransition(async () => {
      try {
        const response = await fetch("/api/leads/ai-action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ leadId: lead.id, action }),
        });
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
          data?: { content: string };
        };

        if (!response.ok || !payload.success || !payload.data) {
          throw new Error(payload.error ?? "AI action failed");
        }

        setAiOutput(payload.data.content);
        toast.success(
          action === "draft_email"
            ? "Follow-up email drafted"
            : action === "client_handoff"
              ? "Client handoff drafted"
              : "Next step suggested"
        );
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "AI action failed"
        );
      }
    });
  }

  if (!lead) {
    return (
      <aside className="flex h-full min-h-[420px] flex-col rounded-xl border bg-muted/20 p-6">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <Sparkles className="mb-3 h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium">Select a lead</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a row to view details
            {advancedLeadTools ? ", update pipeline status," : ""} and run AI
            actions.
          </p>
        </div>
      </aside>
    );
  }

  const mailtoSubject =
    activeAction === "draft_email" && aiOutput
      ? encodeURIComponent(`Following up — ${chatbotName}`)
      : encodeURIComponent(`Hi ${lead.name}`);
  const mailtoBody =
    activeAction === "draft_email" && aiOutput
      ? encodeURIComponent(aiOutput)
      : encodeURIComponent(
          lead.message
            ? `Hi ${lead.name},\n\nThanks for reaching out via ${chatbotName}.\n\n${lead.message}`
            : `Hi ${lead.name},\n\nThanks for reaching out via ${chatbotName}.`
        );

  return (
    <aside className="flex h-full min-h-[420px] flex-col rounded-xl border bg-card">
      <div className="border-b p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Lead profile
            </p>
            <h3 className="mt-1 text-lg font-semibold">{lead.name}</h3>
            <p className="text-sm text-muted-foreground">{lead.email}</p>
          </div>
          <LeadActionsMenu
            lead={lead}
            onDeleted={onDeleted}
            onUpdated={onUpdated}
            align="end"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="secondary">{chatbotName}</Badge>
          <Badge variant="outline">{sourceLabel(lead.source)}</Badge>
          {advancedLeadTools ? <LeadStatusBadge status={lead.status} /> : null}
          {advancedLeadTools && lead.clientName ? (
            <Badge variant="outline">
              <Building2 className="mr-1 h-3 w-3" />
              {lead.clientName}
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="space-y-3 border-b p-5 text-sm">
        {lead.phone ? (
          <div>
            <p className="text-muted-foreground">Phone</p>
            <p className="font-medium">{lead.phone}</p>
          </div>
        ) : null}
        {lead.message ? (
          <div>
            <p className="text-muted-foreground">Message</p>
            <p className="whitespace-pre-wrap">{lead.message}</p>
          </div>
        ) : null}
        <div>
          <p className="text-muted-foreground">Captured</p>
          <p>{formatDateTime(lead.created_at)}</p>
        </div>
        {lead.conversation_id ? (
          <Button variant="outline" size="sm" className="w-full" asChild>
            <Link href={`/dashboard/conversations/${lead.conversation_id}`}>
              <MessageSquare className="mr-2 h-4 w-4" />
              View conversation
            </Link>
          </Button>
        ) : null}
      </div>

      {advancedLeadTools ? (
        <LeadAgencyPanel lead={lead} onUpdated={onUpdated} />
      ) : null}

      <div className="flex flex-1 flex-col p-5">
        <p className="mb-3 flex items-center gap-2 text-sm font-medium">
          <Sparkles className="h-4 w-4 text-primary" />
          AI actions
        </p>
        <div className="space-y-2">
          <Button
            type="button"
            variant="secondary"
            className="w-full justify-start"
            disabled={pending}
            onClick={() => runAction("draft_email")}
          >
            {pending && activeAction === "draft_email" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Mail className="mr-2 h-4 w-4" />
            )}
            Draft follow-up email
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full justify-start"
            disabled={pending}
            onClick={() => runAction("suggest_next_step")}
          >
            {pending && activeAction === "suggest_next_step" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Target className="mr-2 h-4 w-4" />
            )}
            Suggest next step
          </Button>
          {advancedLeadTools ? (
            <Button
              type="button"
              variant="secondary"
              className="w-full justify-start"
              disabled={pending}
              onClick={() => runAction("client_handoff")}
            >
              {pending && activeAction === "client_handoff" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Building2 className="mr-2 h-4 w-4" />
              )}
              Draft client handoff
            </Button>
          ) : null}
          <Button type="button" variant="outline" className="w-full justify-start" asChild>
            <a href={`mailto:${lead.email}?subject=${mailtoSubject}&body=${mailtoBody}`}>
              <Mail className="mr-2 h-4 w-4" />
              Open in email app
            </a>
          </Button>
        </div>

        {aiOutput ? (
          <div className="mt-4 flex flex-1 flex-col">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              {activeAction === "draft_email"
                ? "Email draft"
                : activeAction === "client_handoff"
                  ? "Client handoff"
                  : "Suggested next step"}
            </p>
            <Textarea
              readOnly
              value={aiOutput}
              rows={8}
              className="min-h-[140px] flex-1 resize-none bg-muted/30"
            />
          </div>
        ) : null}
      </div>
    </aside>
  );
}
