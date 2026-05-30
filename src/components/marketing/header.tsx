"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/marketing/ui/brand-logo";
import { ThemeToggle } from "@/components/marketing/ui/theme-toggle";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/#story", label: "Story" },
  { href: "/#fit", label: "Who it's for" },
  { href: "/#platform", label: "Platform" },
  { href: "/#features", label: "Modules" },
  { href: "/pricing", label: "Pricing" },
  { href: "/docs", label: "Resources" },
];

export function MarketingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 md:px-8">
        <BrandLogo size="md" showWordmark />

        <nav className="hidden flex-1 justify-center gap-1 md:flex" aria-label="Main">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm text-q-muted transition hover:bg-q-surface hover:text-q-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          <Link href="/login" className="hidden text-sm text-q-muted hover:text-q-ink sm:inline">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="btn-outline hidden text-xs sm:inline-flex sm:text-sm"
          >
            Start free
          </Link>
          <Link href="/demo" className="btn-brand hidden sm:inline-flex">
            Book a demo
          </Link>
          <ThemeToggle className="sm:hidden" />
          <button
            type="button"
            className="rounded-lg p-2 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className={cn("border-t border-border md:hidden", open ? "block" : "hidden")}>
        <nav className="flex flex-col gap-1 px-5 py-4">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm text-q-muted"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <ThemeToggle className="mt-2 self-start" />
          <Link href="/signup" className="btn-outline mt-2" onClick={() => setOpen(false)}>
            Start free
          </Link>
          <Link href="/demo" className="btn-brand mt-3" onClick={() => setOpen(false)}>
            Book a demo
          </Link>
        </nav>
      </div>
    </header>
  );
}
