"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { DOCS, DOC_SECTIONS } from "@/content/docs";

export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-border p-6 hidden lg:block">
      <Link href="/docs" className="font-semibold text-lg mb-6 block">
        Documentation
      </Link>
      {DOC_SECTIONS.map((section) => (
        <div key={section} className="mb-6">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            {section}
          </p>
          <nav className="space-y-1">
            {DOCS.filter((d) => d.section === section).map((doc) => (
              <Link
                key={doc.slug}
                href={`/docs/${doc.slug}`}
                className={cn(
                  "block text-sm py-1.5 px-2 rounded-md transition-colors",
                  pathname === `/docs/${doc.slug}`
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {doc.title}
              </Link>
            ))}
          </nav>
        </div>
      ))}
    </aside>
  );
}
