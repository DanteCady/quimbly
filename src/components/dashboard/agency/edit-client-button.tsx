"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import type { ClientWorkspace } from "@/types/database";
import { ClientWorkspaceForm } from "@/components/dashboard/agency/client-workspace-form";
import { Button } from "@/components/ui/button";

interface EditClientButtonProps {
  workspace: ClientWorkspace;
}

export function EditClientButton({ workspace }: EditClientButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil className="mr-2 h-4 w-4" />
        Edit client
      </Button>
      <ClientWorkspaceForm
        workspace={workspace}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
