"use client";

import { useState, useTransition } from "react";
import type { Chatbot } from "@/types/database";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bot, Code, EyeOff, LayoutTemplate, MoreHorizontal, Pencil, Rocket, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { publishChatbot, unpublishChatbot } from "@/lib/actions/chatbot";
import { createTemplateFromChatbot } from "@/lib/actions/template";
import {
  LiveBotLicenseDialog,
  isLiveBotLicenseError,
} from "@/components/dashboard/live-bot-license-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatDate } from "@/lib/utils";

interface ChatbotCardProps {
  chatbot: Chatbot;
  templatesAllowed: boolean;
  agencyLicensePrice?: number;
}

export function ChatbotCard({
  chatbot,
  templatesAllowed,
  agencyLicensePrice = 39,
}: ChatbotCardProps) {
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [unpublishOpen, setUnpublishOpen] = useState(false);
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleUseAsTemplate() {
    startTransition(async () => {
      try {
        await createTemplateFromChatbot(chatbot.id);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to create template"
        );
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        const response = await fetch(`/api/chatbots/${chatbot.id}`, {
          method: "DELETE",
        });
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
        };

        if (!response.ok || !payload.success) {
          throw new Error(payload.error ?? "Failed to delete chatbot");
        }

        toast.success(`${chatbot.name} deleted`);
        setDeleteOpen(false);
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to delete chatbot"
        );
      }
    });
  }

  function handleUnpublish() {
    startTransition(async () => {
      try {
        await unpublishChatbot(chatbot.id);
        toast.success(`${chatbot.name} unpublished`);
        setUnpublishOpen(false);
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to unpublish chatbot"
        );
      }
    });
  }

  function handlePublish() {
    startTransition(async () => {
      try {
        await publishChatbot(chatbot.id);
        toast.success(`${chatbot.name} is now live`);
        router.refresh();
      } catch (error) {
        if (isLiveBotLicenseError(error)) {
          setLicenseOpen(true);
          return;
        }
        toast.error(
          error instanceof Error ? error.message : "Failed to publish chatbot"
        );
      }
    });
  }

  return (
    <>
      <Card className="group transition-shadow hover:shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white"
                style={{ backgroundColor: chatbot.primary_color }}
              >
                {chatbot.avatar_text}
              </div>
              <div>
                <CardTitle className="text-base">{chatbot.name}</CardTitle>
                <CardDescription>{chatbot.business_name}</CardDescription>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/chatbots/${chatbot.id}`}>
                    <Bot className="mr-2 h-4 w-4" />
                    Overview
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/chatbots/${chatbot.id}/builder`}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/chatbots/${chatbot.id}/embed`}>
                    <Code className="mr-2 h-4 w-4" />
                    Embed
                  </Link>
                </DropdownMenuItem>
                {chatbot.status === "live" ? (
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      setUnpublishOpen(true);
                    }}
                  >
                    <EyeOff className="mr-2 h-4 w-4" />
                    Unpublish
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    disabled={pending}
                    onSelect={(event) => {
                      event.preventDefault();
                      handlePublish();
                    }}
                  >
                    <Rocket className="mr-2 h-4 w-4" />
                    {pending ? "Publishing..." : "Publish"}
                  </DropdownMenuItem>
                )}
                {templatesAllowed ? (
                  <DropdownMenuItem
                    disabled={pending}
                    onSelect={(event) => {
                      event.preventDefault();
                      handleUseAsTemplate();
                    }}
                  >
                    <LayoutTemplate className="mr-2 h-4 w-4" />
                    {pending ? "Creating template..." : "Use as template"}
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/billing?upgrade=templates">
                      <LayoutTemplate className="mr-2 h-4 w-4" />
                      Use as template
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={(event) => {
                    event.preventDefault();
                    setDeleteOpen(true);
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Badge variant={chatbot.status === "live" ? "success" : "secondary"}>
              {chatbot.status === "live" ? "Live" : "Draft"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Updated {formatDate(chatbot.updated_at)}
            </span>
          </div>
          <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
            <Link href={`/dashboard/chatbots/${chatbot.id}`}>Manage</Link>
          </Button>
        </CardContent>
      </Card>

      <AlertDialog open={unpublishOpen} onOpenChange={setUnpublishOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unpublish {chatbot.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The widget will stop appearing on embedded sites until you publish
              again. Dashboard preview and editing are not affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <Button disabled={pending} onClick={handleUnpublish}>
              {pending ? "Unpublishing..." : "Unpublish chatbot"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {chatbot.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the chatbot, its knowledge, conversations,
              and leads. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={handleDelete}
            >
              {pending ? "Deleting..." : "Delete chatbot"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <LiveBotLicenseDialog
        open={licenseOpen}
        onOpenChange={setLicenseOpen}
        chatbotId={chatbot.id}
        chatbotName={chatbot.name}
        licensePrice={agencyLicensePrice}
        onPublished={() => router.refresh()}
      />
    </>
  );
}
