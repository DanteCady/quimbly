import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SOLUTIONS } from "@/content/solutions";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Solutions",
  description: "Industry-specific AI chatbot solutions for contractors, med spas, law firms, and more.",
  path: "/solutions",
});

export default function SolutionsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-4">Solutions by Industry</h1>
      <p className="text-muted-foreground mb-10 max-w-2xl">
        Pre-built workflows for niches where fast answers and lead capture matter most.
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SOLUTIONS.map((s) => (
          <Link key={s.slug} href={`/solutions/${s.slug}`}>
            <Card className="h-full hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle>{s.title}</CardTitle>
                <CardDescription>{s.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
      <div className="mt-12 text-center">
        <Button asChild size="lg">
          <Link href="/signup">Create My Chatbot <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      </div>
    </div>
  );
}
