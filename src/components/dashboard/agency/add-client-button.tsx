"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ClientWorkspaceForm } from "@/components/dashboard/agency/client-workspace-form";
import { Button } from "@/components/ui/button";

export function AddClientButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Add client
      </Button>
      <ClientWorkspaceForm open={open} onOpenChange={setOpen} />
    </>
  );
}
