import Link from "next/link";
import { Bot, Mail, Plus } from "lucide-react";
import type { WorkspaceDetail } from "@/lib/agency";
import { formatRetainer } from "@/lib/agency";
import { EditClientButton } from "@/components/dashboard/agency/edit-client-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ClientDetailHeaderProps {
  workspace: WorkspaceDetail;
}

export function ClientDetailHeader({ workspace }: ClientDetailHeaderProps) {
  const displayName = workspace.company_name || workspace.client_name;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight">{displayName}</h2>
          <Badge variant={workspace.status === "active" ? "success" : "secondary"}>
            {workspace.status}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Mail className="h-4 w-4" />
            {workspace.client_email}
          </span>
          <span>Contact: {workspace.client_name}</span>
          {workspace.monthly_retainer != null ? (
            <span>Retainer: {formatRetainer(workspace.monthly_retainer)}/mo</span>
          ) : null}
        </div>
        {workspace.notes ? (
          <p className="max-w-2xl text-sm text-muted-foreground">{workspace.notes}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <EditClientButton workspace={workspace} />
        <Button size="sm" asChild>
          <Link href={`/dashboard/chatbots/new?client=${workspace.id}`}>
            <Plus className="mr-2 h-4 w-4" />
            Add chatbot
          </Link>
        </Button>
        <Button variant="secondary" size="sm" asChild>
          <Link href={`/dashboard/chatbots?client=${workspace.id}`}>
            <Bot className="mr-2 h-4 w-4" />
            View bots
          </Link>
        </Button>
      </div>
    </div>
  );
}
