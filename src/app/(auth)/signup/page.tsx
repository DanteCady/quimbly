import { Suspense } from "react";
import SignupContent from "./signup-content";

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center text-sm text-muted-foreground">Loading…</div>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
