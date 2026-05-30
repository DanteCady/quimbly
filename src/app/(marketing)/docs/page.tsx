import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DOCS, DOC_SECTIONS } from "@/content/docs";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Documentation",
  description: "Learn how to build, deploy, and license AI chatbots with Quimbly.",
  path: "/docs",
});

export default function DocsIndexPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-2">Documentation</h1>
      <p className="text-muted-foreground mb-8 max-w-2xl">
        Everything you need to launch AI chatbots, capture leads, and license templates to clients.
      </p>
      {DOC_SECTIONS.map((section) => (
        <section key={section} className="mb-10">
          <h2 className="text-lg font-semibold mb-4">{section}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {DOCS.filter((d) => d.section === section).map((doc) => (
              <Link key={doc.slug} href={`/docs/${doc.slug}`}>
                <Card className="h-full hover:border-primary/50 transition-colors">
                  <CardHeader>
                    <CardTitle className="text-base">{doc.title}</CardTitle>
                    <CardDescription>{doc.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <div className="rounded-xl border border-border bg-accent/30 p-6 mt-8">
        <p className="font-medium mb-2">Ready to build?</p>
        <p className="text-sm text-muted-foreground mb-4">
          Create your first chatbot in minutes with our guided builder.
        </p>
        <Button asChild>
          <Link href="/signup">
            Create My Chatbot <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
