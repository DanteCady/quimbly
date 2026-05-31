"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Code, EyeOff, Rocket } from "lucide-react";
import type { Chatbot } from "@/types/database";
import { publishChatbot, unpublishChatbot } from "@/lib/actions/chatbot";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChatPreview } from "@/components/chatbot/chat-preview";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface StepPublishProps {
  chatbot: Chatbot;
  chatbotId: string;
}

export function StepPublish({ chatbot, chatbotId }: StepPublishProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [unpublishOpen, setUnpublishOpen] = useState(false);
  const isLive = chatbot.status === "live";

  function handlePublish() {
    startTransition(async () => {
      try {
        await publishChatbot(chatbotId);
        toast.success("Chatbot is now live!");
        router.refresh();
      } catch {
        toast.error("Failed to publish");
      }
    });
  }

  function handleUnpublish() {
    startTransition(async () => {
      try {
        await unpublishChatbot(chatbotId);
        toast.success("Chatbot unpublished");
        setUnpublishOpen(false);
        router.refresh();
      } catch {
        toast.error("Failed to unpublish");
      }
    });
  }

  return (
    <>
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{chatbot.name}</CardTitle>
                <CardDescription>{chatbot.business_name}</CardDescription>
              </div>
              <Badge variant={isLive ? "success" : "secondary"}>
                {isLive ? "Live" : "Draft"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border bg-muted/30 p-4">
              <ChatPreview chatbot={chatbot} />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row">
          {!isLive && (
            <Button onClick={handlePublish} disabled={pending} className="flex-1">
              <Rocket className="mr-2 h-4 w-4" />
              {pending ? "Publishing..." : "Publish chatbot"}
            </Button>
          )}
          {isLive && (
            <Button
              variant="outline"
              disabled={pending}
              className="flex-1"
              onClick={() => setUnpublishOpen(true)}
            >
              <EyeOff className="mr-2 h-4 w-4" />
              Unpublish
            </Button>
          )}
          <Button variant="outline" asChild className="flex-1">
            <Link href={`/dashboard/chatbots/${chatbotId}/embed`}>
              <Code className="mr-2 h-4 w-4" />
              Get embed code
            </Link>
          </Button>
          <Button variant="secondary" asChild className="flex-1">
            <Link href={`/dashboard/chatbots/${chatbotId}`}>View overview</Link>
          </Button>
        </div>
      </div>

      <AlertDialog open={unpublishOpen} onOpenChange={setUnpublishOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unpublish {chatbot.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The widget will stop appearing on embedded sites until you publish
              again.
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
    </>
  );
}
