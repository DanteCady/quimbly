import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSolution, SOLUTIONS } from "@/content/solutions";
import { createMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const s = getSolution(slug);
  if (!s) return {};
  return createMetadata({ title: s.headline, description: s.description, path: `/solutions/${slug}` });
}

export default async function SolutionPage({ params }: Props) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/solutions"><ArrowLeft className="mr-2 h-4 w-4" /> All Solutions</Link>
      </Button>
      <h1 className="text-4xl font-bold tracking-tight mb-4">{solution.headline}</h1>
      <p className="text-lg text-muted-foreground mb-8">{solution.description}</p>
      <div className="rounded-xl border border-border p-6 mb-8 gradient-card">
        <h2 className="font-semibold mb-2">Built for {solution.title}</h2>
        <ul className="space-y-2 text-muted-foreground text-sm">
          <li>• Train on your FAQs, services, and policies</li>
          <li>• Capture leads when the bot can&apos;t answer</li>
          <li>• Embed on your website in minutes</li>
          <li>• Reusable templates for client accounts (Creator plan)</li>
        </ul>
      </div>
      <Button asChild size="lg">
        <Link href="/signup">Launch Your {solution.title} Chatbot <ArrowRight className="ml-2 h-4 w-4" /></Link>
      </Button>
    </div>
  );
}
