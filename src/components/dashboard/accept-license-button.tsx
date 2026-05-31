"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function AcceptLicenseButton({ token }: { token: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleAccept() {
    startTransition(async () => {
      try {
        const response = await fetch("/api/licenses/accept", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const body = await response.json();

        if (!response.ok || !body.success) {
          throw new Error(body.error ?? "Failed to accept invitation");
        }

        toast.success("License accepted");
        router.push(`/dashboard/templates/${body.data.templateId}`);
        router.refresh();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to accept invitation"
        );
      }
    });
  }

  return (
    <Button onClick={handleAccept} disabled={pending} className="w-full sm:w-auto">
      {pending ? "Accepting…" : "Accept license"}
    </Button>
  );
}
