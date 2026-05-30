import type { ReactNode } from "react";
import { BrandLogo } from "@/components/marketing/ui/brand-logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="hero-mesh flex min-h-screen w-full flex-col items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-md flex-col items-center">
        <header className="mb-8 flex w-full flex-col items-center text-center">
          <BrandLogo size="xl" showWordmark stacked />
          <p className="mt-4 text-sm text-q-muted md:text-base">
            AI chatbots for your business
          </p>
        </header>

        <div className="glass-card w-full p-8">{children}</div>
      </div>
    </div>
  );
}
