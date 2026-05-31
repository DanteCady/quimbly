import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { BLOG_POSTS } from "@/content/blog";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Blog",
  description: "Insights on AI chatbots, lead capture, and templates for agencies.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-4xl font-bold tracking-tight mb-4">Blog</h1>
      <p className="text-muted-foreground mb-10">
        Product updates, guides, and strategies for AI-powered customer conversations.
      </p>
      <div className="space-y-6">
        {BLOG_POSTS.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`}>
            <Card className="hover:border-primary/50 transition-colors">
              <CardHeader>
                <p className="text-sm text-muted-foreground">
                  {formatDate(post.date)} · {post.author}
                </p>
                <CardTitle>{post.title}</CardTitle>
                <CardDescription>{post.excerpt}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
