"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lead } from "@/types/database";
import { formatDateTime } from "@/lib/utils";
import { ExportButton } from "@/components/dashboard/export-button";
import { LeadActionsMenu } from "@/components/dashboard/lead-actions-menu";
import { LeadStatusBadge } from "@/components/dashboard/lead-status-badge";
import { LeadsSidecar } from "@/components/dashboard/leads-sidecar";
import { TablePagination } from "@/components/dashboard/table-pagination";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
} from "@/lib/lead-crm";
import { cn } from "@/lib/utils";

export type LeadCrmRow = Lead & {
  chatbotName: string;
  clientName?: string | null;
};

interface LeadsCrmProps {
  leads: LeadCrmRow[];
  chatbots: { id: string; name: string }[];
  workspaces?: { id: string; label: string }[];
  totalCount: number;
  page: number;
  pageSize: number;
  chatbotFilter?: string;
  clientFilter?: string;
  statusFilter?: string;
  advancedLeadTools?: boolean;
}

function buildLeadsHref(
  page: number,
  filters?: { chatbot?: string; client?: string; status?: string }
) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (filters?.chatbot) params.set("chatbot", filters.chatbot);
  if (filters?.client) params.set("client", filters.client);
  if (filters?.status) params.set("status", filters.status);
  const query = params.toString();
  return query ? `/dashboard/leads?${query}` : "/dashboard/leads";
}

function buildExportHref(filters?: {
  chatbot?: string;
  client?: string;
  status?: string;
}) {
  const params = new URLSearchParams();
  if (filters?.chatbot) params.set("chatbot", filters.chatbot);
  if (filters?.client) params.set("client", filters.client);
  if (filters?.status) params.set("status", filters.status);
  const query = params.toString();
  return query ? `/api/export/leads?${query}` : "/api/export/leads";
}

function sourceLabel(source: string) {
  if (source === "pre_chat_gate") return "Pre-chat";
  if (source === "widget") return "Widget";
  return source;
}

export function LeadsCrm({
  leads,
  chatbots,
  workspaces = [],
  totalCount,
  page,
  pageSize,
  chatbotFilter,
  clientFilter,
  statusFilter,
  advancedLeadTools = false,
}: LeadsCrmProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(
    leads[0]?.id ?? null
  );
  const [deletedIds, setDeletedIds] = useState<Set<string>>(() => new Set());
  const [updates, setUpdates] = useState<Map<string, LeadCrmRow>>(
    () => new Map()
  );

  const filters = { chatbot: chatbotFilter, client: clientFilter, status: statusFilter };

  const localLeads = useMemo(
    () =>
      leads
        .filter((lead) => !deletedIds.has(lead.id))
        .map((lead) => updates.get(lead.id) ?? lead),
    [leads, deletedIds, updates]
  );

  const selectedLead = useMemo(
    () => localLeads.find((lead) => lead.id === selectedId) ?? null,
    [localLeads, selectedId]
  );

  function handleLeadDeleted(leadId: string) {
    setDeletedIds((current) => new Set(current).add(leadId));
    setSelectedId((current) => (current === leadId ? null : current));
  }

  function handleLeadUpdated(updated: LeadCrmRow) {
    setUpdates((current) => new Map(current).set(updated.id, updated));
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {totalCount} lead{totalCount === 1 ? "" : "s"}
          {advancedLeadTools ? " across your client portfolio" : " captured across your chatbots"}.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {advancedLeadTools && workspaces.length > 0 ? (
            <Select
              value={clientFilter ?? "all"}
              onValueChange={(value) => {
                router.push(
                  buildLeadsHref(1, {
                    ...filters,
                    client: value === "all" ? undefined : value,
                    chatbot: undefined,
                  })
                );
              }}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by client" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All clients</SelectItem>
                {workspaces.map((workspace) => (
                  <SelectItem key={workspace.id} value={workspace.id}>
                    {workspace.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          {advancedLeadTools ? (
            <Select
              value={statusFilter ?? "all"}
              onValueChange={(value) => {
                router.push(
                  buildLeadsHref(1, {
                    ...filters,
                    status: value === "all" ? undefined : value,
                  })
                );
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {LEAD_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {LEAD_STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          <Select
            value={chatbotFilter ?? "all"}
            onValueChange={(value) => {
              router.push(
                buildLeadsHref(1, {
                  ...filters,
                  chatbot: value === "all" ? undefined : value,
                })
              );
            }}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by chatbot" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All chatbots</SelectItem>
              {chatbots.map((bot) => (
                <SelectItem key={bot.id} value={bot.id}>
                  {bot.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ExportButton href={buildExportHref(filters)} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="hidden md:table-cell">Phone</TableHead>
                {advancedLeadTools ? (
                  <TableHead className="hidden lg:table-cell">Client</TableHead>
                ) : null}
                <TableHead>Chatbot</TableHead>
                {advancedLeadTools ? (
                  <TableHead className="hidden lg:table-cell">Status</TableHead>
                ) : null}
                <TableHead className="hidden lg:table-cell">Source</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {localLeads.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={advancedLeadTools ? 9 : 7}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No leads match this filter.
                  </TableCell>
                </TableRow>
              ) : (
                localLeads.map((lead) => (
                  <TableRow
                    key={lead.id}
                    data-state={selectedId === lead.id ? "selected" : undefined}
                    className={cn(
                      "cursor-pointer",
                      selectedId === lead.id && "bg-primary/5 hover:bg-primary/5"
                    )}
                    onClick={() => setSelectedId(lead.id)}
                  >
                    <TableCell className="font-medium">{lead.name}</TableCell>
                    <TableCell>{lead.email}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {lead.phone ?? "—"}
                    </TableCell>
                    {advancedLeadTools ? (
                      <TableCell className="hidden lg:table-cell">
                        {lead.clientName ?? "—"}
                      </TableCell>
                    ) : null}
                    <TableCell>{lead.chatbotName}</TableCell>
                    {advancedLeadTools ? (
                      <TableCell className="hidden lg:table-cell">
                        <LeadStatusBadge status={lead.status} />
                      </TableCell>
                    ) : null}
                    <TableCell className="hidden lg:table-cell">
                      <Badge variant="outline">{sourceLabel(lead.source)}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(lead.created_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <LeadActionsMenu
                        lead={lead}
                        onDeleted={() => handleLeadDeleted(lead.id)}
                        onUpdated={handleLeadUpdated}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="border-t px-4 pb-4">
            <TablePagination
              page={page}
              totalPages={totalPages}
              buildHref={(nextPage) => buildLeadsHref(nextPage, filters)}
            />
          </div>
        </div>

        <LeadsSidecar
          key={selectedLead?.id ?? "none"}
          lead={selectedLead}
          chatbotName={selectedLead?.chatbotName ?? "—"}
          advancedLeadTools={advancedLeadTools}
          onDeleted={
            selectedLead
              ? () => handleLeadDeleted(selectedLead.id)
              : undefined
          }
          onUpdated={handleLeadUpdated}
        />
      </div>
    </div>
  );
}
