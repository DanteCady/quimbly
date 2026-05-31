import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { formatDate } from "@/lib/utils";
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
import type { BotTemplate } from "@/types/database";

export default async function TemplatesPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.templates) {
    redirect("/dashboard/billing?upgrade=templates");
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("bot_templates")
    .select("*")
    .eq("owner_user_id", profile.id)
    .order("updated_at", { ascending: false });

  const templates = (data ?? []) as BotTemplate[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">
          Create reusable chatbot templates for yourself or clients.
        </p>
        <Button asChild>
          <Link href="/dashboard/templates/new">
            <Plus className="mr-2 h-4 w-4" />
            New template
          </Link>
        </Button>
      </div>

      {templates.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No templates yet"
          description="Build a template once and deploy it across multiple clients."
          actionLabel="Create template"
          actionHref="/dashboard/templates/new"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tmpl) => (
            <Card key={tmpl.id} className="transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{tmpl.name}</CardTitle>
                  <Badge variant={tmpl.status === "published" ? "success" : "secondary"}>
                    {tmpl.status}
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2">
                  {tmpl.description ?? "No description"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="capitalize">{tmpl.visibility}</span>
                  <span>{formatDate(tmpl.updated_at)}</span>
                </div>
                <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
                  <Link href={`/dashboard/templates/${tmpl.id}`}>Manage</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
