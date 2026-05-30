"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { convertToFaq, dismissQuestion } from "@/lib/actions/unanswered";

interface Props {
  id: string;
  chatbotId: string;
  question: string;
}

export function UnansweredActions({ id, chatbotId, question }: Props) {
  const [answer, setAnswer] = useState("");
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleConvert() {
    if (!answer.trim()) {
      toast.error("Enter an answer for the FAQ");
      return;
    }
    startTransition(async () => {
      try {
        await convertToFaq(id, chatbotId, answer.trim());
        toast.success("Added to FAQ");
        setOpen(false);
        setAnswer("");
      } catch {
        toast.error("Failed to add FAQ");
      }
    });
  }

  function handleDismiss() {
    startTransition(async () => {
      try {
        await dismissQuestion(id);
        toast.success("Marked as resolved");
      } catch {
        toast.error("Failed to update");
      }
    });
  }

  return (
    <div className="flex gap-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline">
            Add FAQ
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to FAQ</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground mb-2">{question}</p>
          <Textarea
            placeholder="Write the answer..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={4}
          />
          <Button onClick={handleConvert} disabled={pending}>
            Save FAQ
          </Button>
        </DialogContent>
      </Dialog>
      <Button size="sm" variant="ghost" onClick={handleDismiss} disabled={pending}>
        Dismiss
      </Button>
    </div>
  );
}
