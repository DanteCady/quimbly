import Link from "next/link";
import { Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { formatDateTime } from "@/lib/utils";
import { relationName } from "@/lib/supabase/helpers";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ExportButton } from "@/components/dashboard/export-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
export default async function LeadsPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) {
    return (
      <div className="rounded-xl border bg-muted/30 p-8 text-center">
        <h3 className="text-lg font-semibold">Lead capture</h3>
        <p className="mt-2 text-muted-foreground">
          Upgrade to Pro or higher to capture and manage leads.
        </p>
        <Link
          href="/dashboard/billing"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          View plans
        </Link>
      </div>
    );
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("leads")
    .select("*, chatbots(name)")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const leads = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">
          Leads captured from your chatbot conversations.
        </p>
        <ExportButton href="/api/export/leads" />
      </div>

      {leads.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No leads yet"
          description="Enable lead capture on your chatbots to start collecting contact information."
          actionLabel="Manage chatbots"
          actionHref="/dashboard/chatbots"
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All leads</CardTitle>
            <CardDescription>{leads.length} leads captured</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Chatbot</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell className="font-medium">{lead.name}</TableCell>
                    <TableCell>{lead.email}</TableCell>
                    <TableCell>{relationName(lead.chatbots) ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(lead.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
