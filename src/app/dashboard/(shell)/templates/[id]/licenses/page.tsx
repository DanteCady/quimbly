import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Key } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { formatDateTime } from "@/lib/utils";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BotTemplateLicense } from "@/types/database";

export default async function TemplateLicensesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.licensing) {
    redirect("/dashboard/billing?upgrade=licensing");
  }

  const supabase = await createClient();
  const { data: template } = await supabase
    .from("bot_templates")
    .select("id, name, visibility")
    .eq("id", id)
    .eq("owner_user_id", profile.id)
    .single();

  if (!template) notFound();

  const { data: licenses } = await supabase
    .from("bot_template_licenses")
    .select("*")
    .eq("template_id", id)
    .order("created_at", { ascending: false });

  const items = (licenses ?? []) as BotTemplateLicense[];

  const statusVariant = (status: string) => {
    if (status === "active") return "success" as const;
    if (status === "pending") return "warning" as const;
    return "secondary" as const;
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/dashboard/templates/${id}/edit`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to template
        </Link>
      </Button>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Licenses — {template.name}</h2>
          <p className="text-muted-foreground">
            Manage client licenses for this template.
          </p>
        </div>
        <Button disabled>Invite client (coming soon)</Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Key}
          title="No licenses yet"
          description="Issue licenses to clients so they can deploy this template."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All licenses</CardTitle>
            <CardDescription>{items.length} total licenses</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((lic) => (
                  <TableRow key={lic.id}>
                    <TableCell>
                      <Badge variant={statusVariant(lic.status)}>
                        {lic.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="capitalize">{lic.license_type}</TableCell>
                    <TableCell>
                      {lic.monthly_price != null
                        ? `$${lic.monthly_price}/mo`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(lic.created_at)}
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
