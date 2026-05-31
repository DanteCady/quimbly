import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { createDraftTemplate } from "@/lib/actions/template";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function NewTemplatePage() {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.templates) redirect("/dashboard/billing?upgrade=templates");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Create a template</CardTitle>
          <CardDescription>
            Templates are reusable blueprints — defaults, starter knowledge, and
            optional lead capture that roll into new chatbots in one click.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Define welcome copy, tone, and brand color once</li>
            <li>Ship starter FAQs so every deployment has content</li>
            <li>Toggle pre-chat and lead capture for your niche</li>
          </ul>
          <form action={createDraftTemplate}>
            <Button type="submit" className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              Start building template
            </Button>
          </form>
          <Button variant="ghost" className="w-full" asChild>
            <Link href="/dashboard/templates">Back to templates</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}