import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GrowthFeatureShellProps {
  chatbotId: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function GrowthFeatureShell({
  chatbotId,
  title,
  description,
  children,
}: GrowthFeatureShellProps) {
  const appearanceHref = `/dashboard/chatbots/${chatbotId}/builder?step=3`;

  return (
    <div className="mx-auto w-full max-w-none space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href={appearanceHref}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Appearance
        </Link>
      </Button>

      <div>
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      {children}
    </div>
  );
}
