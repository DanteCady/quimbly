import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Demo",
  description:
    "Try Quimbly in action. See how an AI chatbot trained on your business knowledge answers questions and captures leads.",
  path: "/demo",
});

export default function DemoPage() {
  return (
    <div className="px-6 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
            See Quimbly in action
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            This demo shows a sample chatbot trained on a fictional business. Ask about
            hours, services, or pricing to see grounded AI responses in real time.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                Q
              </span>
              <div className="text-left">
                <p className="font-medium">Quimbly Demo Assistant</p>
                <p className="text-xs text-muted-foreground">Sample business · Live preview</p>
              </div>
            </div>
            <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-600">
              Online
            </span>
          </div>

          <div className="flex min-h-[420px] flex-col bg-muted/30">
            <div className="flex-1 space-y-4 p-6">
              <div className="max-w-[80%] rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3 text-sm">
                Hi there! I&apos;m the Quimbly demo assistant. Ask me about our services,
                business hours, or how to get started.
              </div>
              <div className="ml-auto max-w-[80%] rounded-xl rounded-tr-sm bg-primary px-4 py-3 text-sm text-primary-foreground">
                What can Quimbly help my business with?
              </div>
              <div className="max-w-[80%] rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3 text-sm">
                Quimbly helps you launch an AI chatbot trained on your website, FAQs, and
                docs. You can embed it anywhere, capture leads, and review conversations—all
                without enterprise complexity.
              </div>
            </div>

            <div className="border-t border-border bg-card p-4">
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Interactive chat preview — connect your chatbot after signup</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/signup"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Create My Chatbot
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/pricing"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-border px-6 text-sm font-medium transition-colors hover:bg-muted"
          >
            View pricing
          </Link>
        </div>
      </div>
    </div>
  );
}
