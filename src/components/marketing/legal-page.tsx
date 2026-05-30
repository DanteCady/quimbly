import Link from "next/link";
import { createMetadata } from "@/lib/seo";

interface LegalPageProps {
  title: string;
  description: string;
  path: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export function LegalPage({
  title,
  description,
  path,
  lastUpdated = "May 30, 2026",
  children,
}: LegalPageProps) {
  return (
    <article className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <p className="text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{description}</p>
      <div className="prose prose-neutral mt-10 max-w-none space-y-6 text-muted-foreground [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_p]:leading-relaxed">
        {children}
      </div>
      <p className="mt-12 text-sm text-muted-foreground">
        Questions? Contact{" "}
        <a href="mailto:legal@Quimbly.com" className="text-foreground hover:underline">
          legal@Quimbly.com
        </a>
        {" · "}
        <Link href="/" className="text-foreground hover:underline">
          Back to home
        </Link>
      </p>
    </article>
  );
}

export function createLegalMetadata(title: string, description: string, path: string) {
  return createMetadata({ title, description, path });
}
