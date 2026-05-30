import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Key, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { getPlan } from "@/lib/plans";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BotTemplate } from "@/types/database";

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return null;

  const plan = getPlan(profile.plan);
  if (!plan.templates) redirect("/dashboard/billing?upgrade=templates");

  const supabase = await createClient();
  const { data: template } = await supabase
    .from("bot_templates")
    .select("*")
    .eq("id", id)
    .eq("owner_user_id", profile.id)
    .single();

  if (!template) notFound();
  const tmpl = template as BotTemplate;

  const { count: licenseCount } = plan.licensing
    ? await supabase
        .from("bot_template_licenses")
        .select("id", { count: "exact", head: true })
        .eq("template_id", id)
        .eq("status", "active")
    : { count: 0 };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold">{tmpl.name}</h2>
            <Badge variant={tmpl.status === "published" ? "success" : "secondary"}>
              {tmpl.status}
            </Badge>
          </div>
          <p className="mt-1 text-muted-foreground">
            {tmpl.description ?? "No description"}
          </p>
        </div>
        <Button variant="outline" size="sm" disabled>
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Visibility</CardDescription>
            <CardTitle className="text-lg capitalize">{tmpl.visibility}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active licenses</CardDescription>
            <CardTitle className="text-lg">{licenseCount ?? 0}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Default settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tone</span>
            <span className="capitalize">{tmpl.default_tone.replace("_", " ")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Welcome message</span>
            <span className="max-w-xs truncate">{tmpl.default_welcome_message}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created</span>
            <span>{formatDate(tmpl.created_at)}</span>
          </div>
          {tmpl.licensing_enabled && tmpl.price_monthly != null && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">License price</span>
              <span>${tmpl.price_monthly}/mo</span>
            </div>
          )}
        </CardContent>
      </Card>

      {plan.licensing && tmpl.visibility === "licensable" && (
        <Button asChild>
          <Link href={`/dashboard/templates/${id}/licenses`}>
            <Key className="mr-2 h-4 w-4" />
            Manage licenses
          </Link>
        </Button>
      )}
    </div>
  );
}
