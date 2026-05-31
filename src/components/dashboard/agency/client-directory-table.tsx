"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown } from "lucide-react";
import type { AgencyWorkspaceRow } from "@/lib/agency";
import { formatRetainer } from "@/lib/agency";
import { formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SortKey =
  | "company_name"
  | "botCount"
  | "messagesMtd"
  | "leadsMtd"
  | "monthly_retainer";

interface ClientDirectoryTableProps {
  workspaces: AgencyWorkspaceRow[];
  compact?: boolean;
}

export function ClientDirectoryTable({
  workspaces,
  compact = false,
}: ClientDirectoryTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("company_name");
  const [sortAsc, setSortAsc] = useState(true);

  const sorted = useMemo(() => {
    const rows = [...workspaces];
    rows.sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      if (typeof av === "number" && typeof bv === "number") {
        return sortAsc ? av - bv : bv - av;
      }
      return sortAsc
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return compact ? rows.slice(0, 5) : rows;
  }, [workspaces, sortKey, sortAsc, compact]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((v) => !v);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  function SortButton({ label, column }: { label: string; column: SortKey }) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="-ml-3 h-8 gap-1 font-medium"
        onClick={() => toggleSort(column)}
      >
        {label}
        <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
      </Button>
    );
  }

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <SortButton label="Company" column="company_name" />
            </TableHead>
            <TableHead>Contact</TableHead>
            <TableHead className="text-right">
              <SortButton label="Bots" column="botCount" />
            </TableHead>
            <TableHead className="text-right">
              <SortButton label="Messages" column="messagesMtd" />
            </TableHead>
            <TableHead className="text-right">
              <SortButton label="Leads" column="leadsMtd" />
            </TableHead>
            <TableHead className="text-right">
              <SortButton label="Retainer" column="monthly_retainer" />
            </TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((ws) => (
            <TableRow key={ws.id} className="hover:bg-muted/50">
              <TableCell>
                <Link
                  href={`/dashboard/clients/${ws.id}`}
                  className="font-medium hover:text-primary hover:underline"
                >
                  {ws.company_name || ws.client_name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {ws.client_email}
              </TableCell>
              <TableCell className="text-right">
                {ws.liveBotCount}/{ws.botCount}
              </TableCell>
              <TableCell className="text-right">
                {formatNumber(ws.messagesMtd)}
              </TableCell>
              <TableCell className="text-right">{ws.leadsMtd}</TableCell>
              <TableCell className="text-right">
                {formatRetainer(ws.monthly_retainer)}
              </TableCell>
              <TableCell>
                <Badge
                  variant={ws.status === "active" ? "success" : "secondary"}
                >
                  {ws.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
