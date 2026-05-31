"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  Mail,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import type { LeadCrmRow } from "@/components/dashboard/leads-crm";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface LeadActionsMenuProps {
  lead: LeadCrmRow;
  onDeleted?: () => void;
  onUpdated?: (lead: LeadCrmRow) => void;
  align?: "start" | "end";
}

export function LeadActionsMenu({
  lead,
  onDeleted,
  onUpdated,
  align = "end",
}: LeadActionsMenuProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({
    name: lead.name,
    email: lead.email,
    phone: lead.phone ?? "",
    message: lead.message ?? "",
  });

  function openEdit() {
    setForm({
      name: lead.name,
      email: lead.email,
      phone: lead.phone ?? "",
      message: lead.message ?? "",
    });
    setEditOpen(true);
  }

  async function copyText(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`);
    }
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        const response = await fetch(`/api/leads/${lead.id}`, {
          method: "DELETE",
        });
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
        };

        if (!response.ok || !payload.success) {
          throw new Error(payload.error ?? "Failed to delete lead");
        }

        toast.success("Lead deleted");
        setDeleteOpen(false);
        onDeleted?.();
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to delete lead"
        );
      }
    });
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const response = await fetch(`/api/leads/${lead.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim() || null,
            message: form.message.trim() || null,
          }),
        });
        const payload = (await response.json()) as {
          success: boolean;
          error?: string;
          data?: LeadCrmRow;
        };

        if (!response.ok || !payload.success || !payload.data) {
          throw new Error(payload.error ?? "Failed to update lead");
        }

        const updated: LeadCrmRow = {
          ...payload.data,
          chatbotName: lead.chatbotName,
        };

        toast.success("Lead updated");
        setEditOpen(false);
        onUpdated?.(updated);
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to update lead"
        );
      }
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            aria-label={`Actions for ${lead.name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} onClick={(e) => e.stopPropagation()}>
          <DropdownMenuItem onClick={() => copyText("Email", lead.email)}>
            <Copy className="mr-2 h-4 w-4" />
            Copy email
          </DropdownMenuItem>
          {lead.phone ? (
            <DropdownMenuItem onClick={() => copyText("Phone", lead.phone!)}>
              <Copy className="mr-2 h-4 w-4" />
              Copy phone
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem asChild>
            <a href={`mailto:${lead.email}`}>
              <Mail className="mr-2 h-4 w-4" />
              Email lead
            </a>
          </DropdownMenuItem>
          {lead.conversation_id ? (
            <DropdownMenuItem asChild>
              <Link href={`/dashboard/conversations/${lead.conversation_id}`}>
                <MessageSquare className="mr-2 h-4 w-4" />
                View conversation
              </Link>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={openEdit}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit lead
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete lead
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Edit lead</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`lead-name-${lead.id}`}>Name</Label>
              <Input
                id={`lead-name-${lead.id}`}
                value={form.name}
                onChange={(e) =>
                  setForm((current) => ({ ...current, name: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`lead-email-${lead.id}`}>Email</Label>
              <Input
                id={`lead-email-${lead.id}`}
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((current) => ({ ...current, email: e.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`lead-phone-${lead.id}`}>Phone</Label>
              <Input
                id={`lead-phone-${lead.id}`}
                value={form.phone}
                onChange={(e) =>
                  setForm((current) => ({ ...current, phone: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`lead-message-${lead.id}`}>Message</Label>
              <Textarea
                id={`lead-message-${lead.id}`}
                value={form.message}
                rows={4}
                onChange={(e) =>
                  setForm((current) => ({ ...current, message: e.target.value }))
                }
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
            <AlertDialogDescription>
              {lead.name} ({lead.email}) will be removed permanently. This cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={handleDelete}
            >
              {pending ? "Deleting..." : "Delete lead"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
