import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getIntegration, INTEGRATIONS } from "@/content/integrations";
import { getEmbedScript } from "@/lib/utils";
import { createMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return INTEGRATIONS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = getIntegration(slug);
  if (!item) return {};
  return createMetadata({
    title: `${item.title} Integration`,
    description: item.description,
    path: `/integrations/${slug}`,
  });
}

export default async function IntegrationPage({ params }: Props) {
  const { slug } = await params;
  const item = getIntegration(slug);
  if (!item) notFound();

  const script = getEmbedScript("YOUR_CHATBOT_ID");

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/integrations">
          <ArrowLeft className="mr-2 h-4 w-4" />
          All integrations
        </Link>
      </Button>
      <h1 className="text-3xl font-bold tracking-tight mb-4">
        Quimbly + {item.title}
      </h1>
      <p className="text-muted-foreground mb-8">{item.description}</p>

      <div className="space-y-6">
        <section>
          <h2 className="text-lg font-semibold mb-2">Embed script</h2>
          <p className="text-sm text-muted-foreground mb-3">
            Copy your chatbot embed code from the Quimbly dashboard and paste it into your{" "}
            {item.title} site.
          </p>
          <pre className="bg-muted rounded-lg p-4 text-sm overflow-x-auto">
            <code>{script}</code>
          </pre>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2">Documentation</h2>
          <Link href={`/docs/${slug}`} className="text-primary hover:underline text-sm">
            Read the full {item.title} setup guide →
          </Link>
        </section>
      </div>
    </div>
  );
}
