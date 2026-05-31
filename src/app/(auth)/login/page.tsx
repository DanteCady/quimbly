import { Suspense } from "react";
import { isGoogleOAuthConfigured } from "@/lib/auth/env";
import LoginContent from "./login-content";

export default function Page() {
  const googleEnabled = isGoogleOAuthConfigured();

  return (
    <Suspense fallback={<div className="text-center text-sm text-muted-foreground">Loading…</div>}>
      <LoginContent googleEnabled={googleEnabled} />
    </Suspense>
  );
}
