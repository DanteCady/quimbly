import Link from "next/link";
import { INTEGRATIONS } from "@/content/integrations";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Integrations",
  description: "Embed Quimbly on WordPress, Shopify, Webflow, Framer, and Squarespace.",
  path: "/integrations",
});

export default function IntegrationsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-4">Integrations</h1>
      <p className="text-muted-foreground mb-10 max-w-2xl">
        Add Quimbly to your favorite platforms with a single script tag.
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {INTEGRATIONS.map((i) => (
          <Link key={i.slug} href={`/integrations/${i.slug}`}>
            <Card className="h-full hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle>{i.title}</CardTitle>
                <CardDescription>{i.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
