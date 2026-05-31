"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  LayoutTemplate,
  Loader2,
  Sparkles,
  Wrench,
} from "lucide-react";
import { createDraftChatbot } from "@/lib/actions/chatbot";
import { AiBuildLoadingScreen } from "@/components/chatbot/ai-build-loading-screen";
import { CreateFromTemplate } from "@/components/chatbot/create-from-template";
import type { TemplatePickerItem } from "@/components/chatbot/template-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface NewChatbotChoiceProps {
  aiSetupAllowed: boolean;
  templatesAllowed: boolean;
  templates: TemplatePickerItem[];
  clientWorkspaceId?: string;
}

type CreationMode = "choose" | "ai" | "template";

export function NewChatbotChoice({
  aiSetupAllowed,
  templatesAllowed,
  templates,
  clientWorkspaceId,
}: NewChatbotChoiceProps) {
  const router = useRouter();
  const [mode, setMode] = useState<CreationMode>("choose");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [isAiBuilding, setIsAiBuilding] = useState(false);
  const aiAbortRef = useRef<AbortController | null>(null);
  const [manualPending, startManual] = useTransition();

  function handleCancelAiSetup() {
    aiAbortRef.current?.abort();
    aiAbortRef.current = null;
    setIsAiBuilding(false);
    toast.message("AI setup cancelled");
  }

  function handleManual() {
    startManual(async () => {
      try {
        await createDraftChatbot(clientWorkspaceId);
      } catch {
        toast.error("Failed to create chatbot");
      }
    });
  }

  async function handleAiSetup(e: React.FormEvent) {
    e.preventDefault();
    if (!websiteUrl.trim()) {
      toast.error("Enter your website URL");
      return;
    }

    const controller = new AbortController();
    aiAbortRef.current = controller;
    setIsAiBuilding(true);

    try {
      const response = await fetch("/api/chatbots/ai-setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ websiteUrl: websiteUrl.trim() }),
        signal: controller.signal,
      });

      const payload = (await response.json()) as {
        success: boolean;
        error?: string;
        data?: {
          chatbotId: string;
          businessName: string;
          chatbotName: string;
          recommendedGoal: string;
          knowledgeImported: number;
          pagesScanned: number;
        };
      };

      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.error ?? "AI setup failed");
      }

      const { chatbotId, businessName, knowledgeImported } = payload.data;
      toast.success(
        `Created ${businessName} with ${knowledgeImported} knowledge item(s). Review your recommended goal.`
      );
      router.push(`/dashboard/chatbots/${chatbotId}/builder?step=1&from=ai`);
      router.refresh();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      toast.error(
        error instanceof Error ? error.message : "Failed to create chatbot"
      );
    } finally {
      if (aiAbortRef.current === controller) {
        aiAbortRef.current = null;
      }
      setIsAiBuilding(false);
    }
  }

  if (mode === "template") {
    return (
      <CreateFromTemplate templates={templates} onBack={() => setMode("choose")} />
    );
  }

  if (mode === "ai") {
    if (isAiBuilding) {
      return (
        <AiBuildLoadingScreen
          websiteUrl={websiteUrl.trim()}
          onCancel={handleCancelAiSetup}
        />
      );
    }

    return (
      <div className="mx-auto max-w-lg space-y-6">
        <Button variant="ghost" size="sm" onClick={() => setMode("choose")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>AI setup</CardTitle>
                <CardDescription>
                  We scan your site and fill in your business name, description,
                  and knowledge base automatically.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAiSetup} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ai-website-url">Website URL</Label>
                <Input
                  id="ai-website-url"
                  type="url"
                  placeholder="https://yourbusiness.com"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  disabled={isAiBuilding}
                  required
                  autoFocus
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Scans your homepage and key pages. You&apos;ll land in Appearance
                to customize the widget, then publish.
              </p>
              <Button type="submit" className="w-full" disabled={isAiBuilding}>
                <Sparkles className="mr-2 h-4 w-4" />
                Create with AI
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold">Create a chatbot</h2>
        <p className="mt-2 text-muted-foreground">
          Start from a template, scan your site with AI, or walk through the
          builder step by step.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card
          className={cn(
            "flex flex-col transition hover:border-primary/40 hover:shadow-md",
            templatesAllowed && "border-primary/20"
          )}
        >
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LayoutTemplate className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">From template</CardTitle>
            <CardDescription>
              Deploy a reusable blueprint with starter knowledge, tone, and
              widget defaults already in place.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto">
            {templatesAllowed ? (
              <Button className="w-full" onClick={() => setMode("template")}>
                Choose template
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Available on Creator and Agency.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/dashboard/billing?upgrade=templates">
                    Upgrade to Creator
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card
          className={cn(
            "flex flex-col transition hover:border-primary/40 hover:shadow-md",
            aiSetupAllowed && "border-primary/20"
          )}
        >
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">AI setup</CardTitle>
            <CardDescription>
              Paste your website URL. We capture your business name, description,
              and knowledge — then you customize and publish.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto">
            {aiSetupAllowed ? (
              <Button className="w-full" onClick={() => setMode("ai")}>
                Create with AI
              </Button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Available on Pro and above.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/dashboard/billing?upgrade=ai-setup">Upgrade to Pro</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col transition hover:border-border hover:shadow-md">
          <CardHeader>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Wrench className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">Manual setup</CardTitle>
            <CardDescription>
              Use the 5-step builder to enter basics, knowledge, appearance,
              behavior, and embed code yourself.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleManual}
              disabled={manualPending}
            >
              {manualPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Bot className="mr-2 h-4 w-4" />
                  Create manually
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
