import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/marketing/ui/brand-logo";
import { brand } from "@/lib/brand";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="hero-mesh flex min-h-screen flex-col">
      <header className="border-b border-border/60 bg-transparent">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href={brand.homeHref}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to home
          </Link>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo size="auth" stacked href={brand.homeHref} />
        </div>

        <div className="glass-card w-full p-8">{children}</div>
      </div>
    </div>
  );
}
