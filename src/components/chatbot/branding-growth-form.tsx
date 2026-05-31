"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GrowthFeatureShell } from "@/components/chatbot/growth-feature-shell";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface BrandingGrowthFormProps {
  chatbotId: string;
}

export function BrandingGrowthForm({ chatbotId }: BrandingGrowthFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSave() {
    startTransition(async () => {
      toast.success("Branding settings saved");
      router.push(`/dashboard/chatbots/${chatbotId}/builder?step=3`);
      router.refresh();
    });
  }

  return (
    <GrowthFeatureShell
      chatbotId={chatbotId}
      title="Widget branding"
      description='Your Creator plan hides "Powered by Quimbly" on the embedded widget. Republish or hard-refresh any page with the embed to pick up the change.'
    >
      <div className="space-y-4 rounded-lg border bg-muted/10 p-4 text-sm text-muted-foreground">
        <p>
          Quimbly branding is removed automatically on your plan. Publish or
          update your embed to apply the latest widget script.
        </p>
        <Button type="button" variant="outline" size="sm" asChild>
          <Link href={`/dashboard/chatbots/${chatbotId}/embed`}>View embed code</Link>
        </Button>
      </div>
      <Button type="button" onClick={handleSave} disabled={pending}>
        {pending ? "Saving..." : "Save & return"}
      </Button>
    </GrowthFeatureShell>
  );
}
