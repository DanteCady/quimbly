import Link from "next/link";
import { BrandLogo } from "@/components/marketing/ui/brand-logo";

const cols = {
  Product: [
    { href: "/#platform", label: "Platform" },
    { href: "/#features", label: "Modules" },
    { href: "/integrations", label: "Integrations" },
    { href: "/pricing", label: "Pricing" },
  ],
  Resources: [
    { href: "/docs", label: "Documentation" },
    { href: "/blog", label: "Blog" },
    { href: "/demo", label: "Demo" },
  ],
  Company: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    { href: "/security", label: "Security" },
  ],
};

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-background section-py">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-4">
          <div>
            <BrandLogo size="footer" />
            <p className="mt-4 text-sm leading-relaxed text-q-muted">
              AI chatbots trained on your business knowledge. Built for teams that need
              answers without enterprise bloat.
            </p>
          </div>
          {Object.entries(cols).map(([title, links]) => (
            <div key={title}>
              <p className="text-sm font-semibold text-q-ink">{title}</p>
              <ul className="mt-4 space-y-2">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-q-muted transition hover:text-q-purple"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-8 text-sm text-q-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Quimbly. All rights reserved.</p>
          <a href="mailto:hello@quimbly.com" className="hover:text-q-purple">
            hello@quimbly.com
          </a>
        </div>
      </div>
    </footer>
  );
}
