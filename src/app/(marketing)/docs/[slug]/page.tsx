import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDoc, DOCS } from "@/content/docs";
import { createMetadata } from "@/lib/seo";
import { DocContent } from "@/components/docs/doc-content";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) return {};
  return createMetadata({ title: doc.title, description: doc.description, path: `/docs/${slug}` });
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();

  const idx = DOCS.findIndex((d) => d.slug === slug);
  const prev = DOCS[idx - 1];
  const next = DOCS[idx + 1];

  return (
    <article className="max-w-3xl">
      <p className="text-sm text-muted-foreground mb-2">{doc.section}</p>
      <h1 className="text-3xl font-bold tracking-tight mb-4">{doc.title}</h1>
      <DocContent slug={slug} />
      <div className="flex justify-between mt-12 pt-6 border-t border-border">
        {prev ? (
          <Button variant="ghost" asChild>
            <Link href={`/docs/${prev.slug}`}>
              <ArrowLeft className="mr-2 h-4 w-4" /> {prev.title}
            </Link>
          </Button>
        ) : (
          <div />
        )}
        {next && (
          <Button variant="ghost" asChild>
            <Link href={`/docs/${next.slug}`}>
              {next.title} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
}
