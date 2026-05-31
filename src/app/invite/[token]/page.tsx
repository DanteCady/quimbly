import Link from "next/link";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { AcceptLicenseButton } from "@/components/dashboard/accept-license-button";
import { Button } from "@/components/ui/button";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;
  const supabase = createServiceClient();

  const { data: license } = await supabase
    .from("bot_template_licenses")
    .select("id, status, owner_user_id, template_id")
    .eq("invitation_token", token)
    .maybeSingle();

  if (!license || license.status !== "pending") {
    notFound();
  }

  const { data: template } = await supabase
    .from("bot_templates")
    .select("name, description")
    .eq("id", license.template_id)
    .maybeSingle();

  const authClient = await createClient();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  const loginHref = `/login?redirect=${encodeURIComponent(`/invite/${token}`)}`;
  const signupHref = `/signup?redirect=${encodeURIComponent(`/invite/${token}`)}`;

  return (
    <AuthShell>
      <div className="space-y-6 text-center">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Template license invitation
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {template?.name ?? "Quimbly template"}
          </h1>
          {template?.description ? (
            <p className="text-sm text-muted-foreground">{template.description}</p>
          ) : null}
        </div>

        {user ? (
          user.id === license.owner_user_id ? (
            <p className="text-sm text-muted-foreground">
              This invitation was issued from your account. Share this link with your
              client instead.
            </p>
          ) : (
            <AcceptLicenseButton token={token} />
          )
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Sign in or create an account to accept this license and deploy the
              template.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button asChild>
                <Link href={loginHref}>Sign in</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={signupHref}>Create account</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
