"use client";

import type { ReactNode } from "react";
import type { PlanId } from "@/types/database";
import { SidebarProvider } from "@/components/dashboard/sidebar-context";
import { Sidebar } from "@/components/dashboard/sidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

interface DashboardShellProps {
  plan: PlanId;
  email: string;
  fullName?: string | null;
  children: ReactNode;
}

export function DashboardShell({
  plan,
  email,
  fullName,
  children,
}: DashboardShellProps) {
  return (
    <SidebarProvider>
      <div className="flex h-screen bg-background">
        <Sidebar plan={plan} email={email} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <DashboardHeader email={email} fullName={fullName} />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
