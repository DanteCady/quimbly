"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  LayoutTemplate,
  Loader2,
  Rocket,
  Settings2,
  Sparkles,
} from "lucide-react";
import type { BotTemplate } from "@/types/database";
import {
  createChatbotFromTemplate,
  updateTemplate,
  type TemplateEditorPayload,
} from "@/lib/actions/template";
import { normalizeStarterKnowledge } from "@/lib/template-knowledge";
import { readTemplateFeatures } from "@/lib/template-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { TemplateKnowledgeFields } from "@/components/chatbot/template-editor/template-knowledge-fields";
import { toast } from "sonner";

interface TemplateEditorProps {
  template: BotTemplate;
  licensingAllowed: boolean;
}

type EditorTab = "overview" | "defaults" | "knowledge" | "features";

function templateToForm(template: BotTemplate): TemplateEditorPayload {
  const features = readTemplateFeatures(template.builder_layout);

  return {
    name: template.name,
    description: template.description,
    niche: template.niche,
    visibility: template.visibility,
    status: template.status,
    default_welcome_message: template.default_welcome_message,
    default_placeholder_text: template.default_placeholder_text,
    default_tone: template.default_tone,
    default_goal: template.default_goal ?? "support",
    default_fallback_message: template.default_fallback_message,
    default_primary_color: template.default_primary_color,
    feature_pre_chat_gate:
      template.feature_pre_chat_gate ?? features.preChatGate,
    feature_lead_capture:
      template.feature_lead_capture ?? features.leadCapture,
    starter_knowledge: normalizeStarterKnowledge(template.starter_knowledge),
    licensing_enabled: template.licensing_enabled,
    price_monthly: template.price_monthly,
  };
}

export function TemplateEditor({
  template,
  licensingAllowed,
}: TemplateEditorProps) {
  const router = useRouter();
  const [tab, setTab] = useState<EditorTab>("overview");
  const [form, setForm] = useState(() => templateToForm(template));
  const [pending, startTransition] = useTransition();
  const [deployPending, startDeploy] = useTransition();

  const knowledgeCount = form.starter_knowledge.length;
  const stepCount = useMemo(() => {
    let count = 4;
    if (form.feature_pre_chat_gate) count += 1;
    if (form.feature_lead_capture) count += 1;
    return count;
  }, [form.feature_lead_capture, form.feature_pre_chat_gate]);

  function patchForm(patch: Partial<TemplateEditorPayload>) {
    setForm((current) => ({ ...current, ...patch }));
  }

  function handleSave(publish = false) {
    startTransition(async () => {
      try {
        await updateTemplate(template.id, {
          ...form,
          status: publish ? "published" : form.status ?? "draft",
        });
        toast.success(publish ? "Template published" : "Template saved");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to save template"
        );
      }
    });
  }

  function handleDeploy() {
    startDeploy(async () => {
      try {
        await createChatbotFromTemplate(template.id);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to create chatbot"
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <Button variant="ghost" size="sm" className="-ml-2 w-fit" asChild>
            <Link href="/dashboard/templates">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Templates
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-semibold">{form.name || "Untitled template"}</h2>
            <Badge variant={form.status === "published" ? "success" : "secondary"}>
              {form.status ?? template.status}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Blueprint your bot defaults, starter knowledge, and optional lead
            capture — then spin up new chatbots in one click.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={pending} onClick={() => handleSave()}>
            {pending ? "Saving..." : "Save draft"}
          </Button>
          <Button disabled={pending} onClick={() => handleSave(true)}>
            Publish template
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        <Tabs value={tab} onValueChange={(value) => setTab(value as EditorTab)}>
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1 lg:grid-cols-4">
            <TabsTrigger value="overview" className="gap-2">
              <LayoutTemplate className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="defaults" className="gap-2">
              <Sparkles className="h-4 w-4" />
              Bot defaults
            </TabsTrigger>
            <TabsTrigger value="knowledge" className="gap-2">
              <BookOpen className="h-4 w-4" />
              Knowledge
            </TabsTrigger>
            <TabsTrigger value="features" className="gap-2">
              <Settings2 className="h-4 w-4" />
              Features
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Template details</CardTitle>
                <CardDescription>
                  Name and describe what this blueprint is for.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="template-name">Template name</Label>
                  <Input
                    id="template-name"
                    value={form.name}
                    onChange={(e) => patchForm({ name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-description">Description</Label>
                  <Textarea
                    id="template-description"
                    value={form.description ?? ""}
                    rows={3}
                    onChange={(e) => patchForm({ description: e.target.value })}
                    placeholder="What niche or client type is this built for?"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-niche">Niche / industry</Label>
                  <Input
                    id="template-niche"
                    value={form.niche ?? ""}
                    placeholder="e.g. Real estate, dental, SaaS"
                    onChange={(e) => patchForm({ niche: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Visibility</Label>
                  <Select
                    value={form.visibility}
                    onValueChange={(value) =>
                      patchForm({
                        visibility: value as TemplateEditorPayload["visibility"],
                        licensing_enabled:
                          value === "licensable" ? form.licensing_enabled : false,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="private">Private — only you</SelectItem>
                      <SelectItem value="shareable">Shareable — your team</SelectItem>
                      <SelectItem value="licensable">Licensable — sell to clients</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {licensingAllowed && form.visibility === "licensable" ? (
                  <div className="space-y-2 rounded-lg border bg-muted/20 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <Label htmlFor="licensing-enabled">Enable licensing</Label>
                        <p className="text-sm text-muted-foreground">
                          Allow clients to deploy this template under a license.
                        </p>
                      </div>
                      <Switch
                        id="licensing-enabled"
                        checked={form.licensing_enabled}
                        onCheckedChange={(checked) =>
                          patchForm({ licensing_enabled: checked })
                        }
                      />
                    </div>
                    {form.licensing_enabled ? (
                      <div className="space-y-2">
                        <Label htmlFor="license-price">Monthly license price (USD)</Label>
                        <Input
                          id="license-price"
                          type="number"
                          min={0}
                          step={1}
                          value={form.price_monthly ?? ""}
                          onChange={(e) =>
                            patchForm({
                              price_monthly: e.target.value
                                ? Number(e.target.value)
                                : null,
                            })
                          }
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="defaults" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Default bot settings</CardTitle>
                <CardDescription>
                  Applied when someone creates a chatbot from this template.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="default-goal">Primary goal</Label>
                    <Select
                      value={form.default_goal}
                      onValueChange={(value) =>
                        patchForm({ default_goal: value as TemplateEditorPayload["default_goal"] })
                      }
                    >
                      <SelectTrigger id="default-goal">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="support">Customer support</SelectItem>
                        <SelectItem value="sales">Sales</SelectItem>
                        <SelectItem value="lead_capture">Lead capture</SelectItem>
                        <SelectItem value="faq">FAQ</SelectItem>
                        <SelectItem value="booking_help">Booking help</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="default-tone">Tone</Label>
                    <Select
                      value={form.default_tone}
                      onValueChange={(value) =>
                        patchForm({ default_tone: value as TemplateEditorPayload["default_tone"] })
                      }
                    >
                      <SelectTrigger id="default-tone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="friendly">Friendly</SelectItem>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="concise">Concise</SelectItem>
                        <SelectItem value="helpful">Helpful</SelectItem>
                        <SelectItem value="sales_focused">Sales focused</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="default-welcome">Welcome message</Label>
                  <Input
                    id="default-welcome"
                    value={form.default_welcome_message}
                    onChange={(e) =>
                      patchForm({ default_welcome_message: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="default-placeholder">Input placeholder</Label>
                  <Input
                    id="default-placeholder"
                    value={form.default_placeholder_text}
                    onChange={(e) =>
                      patchForm({ default_placeholder_text: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="default-fallback">Fallback message</Label>
                  <Textarea
                    id="default-fallback"
                    value={form.default_fallback_message}
                    rows={3}
                    onChange={(e) =>
                      patchForm({ default_fallback_message: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="default-color">Primary color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="default-color"
                      type="color"
                      className="h-9 w-14 p-1"
                      value={form.default_primary_color}
                      onChange={(e) =>
                        patchForm({ default_primary_color: e.target.value })
                      }
                    />
                    <Input
                      value={form.default_primary_color}
                      onChange={(e) =>
                        patchForm({ default_primary_color: e.target.value })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="knowledge" className="mt-4">
            <TemplateKnowledgeFields
              items={form.starter_knowledge}
              onChange={(items) => patchForm({ starter_knowledge: items })}
            />
          </TabsContent>

          <TabsContent value="features" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Included setup steps</CardTitle>
                <CardDescription>
                  Choose which growth features are pre-enabled when deploying
                  this template.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start justify-between gap-4 rounded-lg border p-4">
                  <div>
                    <p className="font-medium">Pre-chat form</p>
                    <p className="text-sm text-muted-foreground">
                      Collect visitor details before the first message.
                    </p>
                  </div>
                  <Switch
                    checked={form.feature_pre_chat_gate}
                    onCheckedChange={(checked) =>
                      patchForm({ feature_pre_chat_gate: checked })
                    }
                  />
                </div>
                <div className="flex items-start justify-between gap-4 rounded-lg border p-4">
                  <div>
                    <p className="font-medium">In-chat lead capture</p>
                    <p className="text-sm text-muted-foreground">
                      Ask for contact info when the bot cannot answer.
                    </p>
                  </div>
                  <Switch
                    checked={form.feature_lead_capture}
                    onCheckedChange={(checked) =>
                      patchForm({ feature_lead_capture: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div
              className="h-2"
              style={{ backgroundColor: form.default_primary_color }}
            />
            <CardHeader>
              <CardTitle className="text-base">Template preview</CardTitle>
              <CardDescription>
                What deployers get out of the box.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Setup steps</span>
                <span className="font-medium">{stepCount}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Starter knowledge</span>
                <span className="font-medium">{knowledgeCount} items</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Goal</span>
                <span className="font-medium capitalize">
                  {form.default_goal.replace("_", " ")}
                </span>
              </div>
              <div className="rounded-lg border bg-muted/20 p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Welcome preview
                </p>
                <p className="mt-2">{form.default_welcome_message}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Try it yourself</CardTitle>
              <CardDescription>
                Create a chatbot from this template and walk through the builder.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                className="w-full"
                disabled={deployPending || pending}
                onClick={handleDeploy}
              >
                {deployPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Rocket className="mr-2 h-4 w-4" />
                    Create chatbot from template
                  </>
                )}
              </Button>
              {licensingAllowed && form.visibility === "licensable" ? (
                <Button variant="outline" className="w-full" asChild>
                  <Link href={`/dashboard/templates/${template.id}/licenses`}>
                    Manage licenses
                  </Link>
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
