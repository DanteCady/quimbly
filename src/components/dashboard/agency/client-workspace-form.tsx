"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ClientWorkspace } from "@/types/database";
import {
  createClientWorkspace,
  updateClientWorkspace,
} from "@/lib/actions/client-workspace";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface ClientWorkspaceFormProps {
  workspace?: ClientWorkspace;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ClientWorkspaceForm({
  workspace,
  open = false,
  onOpenChange,
}: ClientWorkspaceFormProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [pending, startTransition] = useTransition();
  const isEdit = Boolean(workspace);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [form, setForm] = useState({
    client_name: workspace?.client_name ?? "",
    client_email: workspace?.client_email ?? "",
    company_name: workspace?.company_name ?? "",
    monthly_retainer: workspace?.monthly_retainer?.toString() ?? "",
    notes: workspace?.notes ?? "",
    status: workspace?.status ?? "active",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const retainer = form.monthly_retainer.trim()
      ? parseFloat(form.monthly_retainer)
      : null;

    startTransition(async () => {
      try {
        const payload = {
          client_name: form.client_name,
          client_email: form.client_email,
          company_name: form.company_name,
          monthly_retainer: retainer,
          notes: form.notes,
          status: form.status as "active" | "inactive",
        };

        if (isEdit && workspace) {
          await updateClientWorkspace(workspace.id, payload);
          toast.success("Client updated");
        } else {
          const id = await createClientWorkspace(payload);
          toast.success("Client added");
          router.push(`/dashboard/clients/${id}`);
        }
        onOpenChange?.(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  if (!mounted) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit client" : "Add client"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update client details and retainer."
              : "Create a workspace for a client you operate on Quimbly."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client_name">Contact name</Label>
            <Input
              id="client_name"
              value={form.client_name}
              onChange={(e) => setForm({ ...form, client_name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="client_email">Contact email</Label>
            <Input
              id="client_email"
              type="email"
              value={form.client_email}
              onChange={(e) => setForm({ ...form, client_email: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="company_name">Company name</Label>
            <Input
              id="company_name"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="monthly_retainer">Monthly retainer (optional)</Label>
            <Input
              id="monthly_retainer"
              type="number"
              min="0"
              step="0.01"
              placeholder="499"
              value={form.monthly_retainer}
              onChange={(e) =>
                setForm({ ...form, monthly_retainer: e.target.value })
              }
            />
          </div>
          {isEdit ? (
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm({ ...form, status: v as "active" | "inactive" })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="notes">Internal notes (optional)</Label>
            <Textarea
              id="notes"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : isEdit ? "Save changes" : "Add client"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
