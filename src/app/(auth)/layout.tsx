import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="gradient-hero flex min-h-full flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            Q
          </span>
          <span className="text-2xl font-semibold tracking-tight text-foreground">
            Quimbly
          </span>
        </Link>
        <p className="mt-2 text-sm text-muted-foreground">
          AI chatbots for your business
        </p>
      </div>

      <div className="gradient-card w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
        {children}
      </div>
    </div>
  );
}
