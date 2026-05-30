import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BLOG_POSTS, getBlogPost } from "@/content/blog";
import { formatDate } from "@/lib/utils";
import { createMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return createMetadata({ title: post.title, description: post.excerpt, path: `/blog/${slug}` });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-16">
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/blog"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Blog</Link>
      </Button>
      <p className="text-sm text-muted-foreground mb-2">
        {formatDate(post.date)} · {post.author}
      </p>
      <h1 className="text-4xl font-bold tracking-tight mb-6">{post.title}</h1>
      <div className="prose prose-zinc dark:prose-invert max-w-none">
        <p className="text-lg text-muted-foreground leading-relaxed">{post.excerpt}</p>
        <p className="leading-relaxed mt-6">
          Quimbly helps businesses launch AI chatbots trained on their own knowledge — without enterprise
          complexity. Train on your website, FAQs, and docs. Embed anywhere. Capture leads. Reduce repetitive support.
        </p>
        <p className="leading-relaxed mt-4">
          Ready to get started?{" "}
          <Link href="/signup" className="text-primary hover:underline">Create your chatbot</Link> in minutes.
        </p>
      </div>
    </article>
  );
}
