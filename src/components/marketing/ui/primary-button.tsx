"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

export function PrimaryButton({
  href,
  children,
  variant = "brand",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "brand" | "inverse" | "ghost";
  className?: string;
}) {
  const styles = {
    brand:
      "text-white bg-gradient-to-br from-q-accent via-q-accent-muted to-q-accent-secondary shadow-lg shadow-q-accent/25 hover:brightness-105",
    inverse: "bg-white text-q-accent shadow-none hover:bg-white/90",
    ghost: "border border-q-stroke bg-white/80 text-q-text-primary hover:bg-white",
  };

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition",
        styles[variant],
        className
      )}
    >
      {children}
    </Link>
  );
}
