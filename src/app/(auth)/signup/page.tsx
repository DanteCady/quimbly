import { Suspense } from "react";
import { isGoogleOAuthConfigured } from "@/lib/auth/env";
import SignupContent from "./signup-content";

export default function SignupPage() {
  const googleEnabled = isGoogleOAuthConfigured();

  return (
    <Suspense
      fallback={
        <div className="text-center text-sm text-muted-foreground">Loading…</div>
      }
    >
      <SignupContent googleEnabled={googleEnabled} />
    </Suspense>
  );
}
