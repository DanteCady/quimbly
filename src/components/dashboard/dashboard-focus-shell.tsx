import type { ReactNode } from "react";
import { FocusHeader } from "@/components/dashboard/focus-header";

interface DashboardFocusShellProps {
  email: string;
  fullName?: string | null;
  children: ReactNode;
}

export function DashboardFocusShell({
  email,
  fullName,
  children,
}: DashboardFocusShellProps) {
  return (
    <div className="flex h-screen flex-col bg-background">
      <FocusHeader email={email} fullName={fullName} />
      <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:px-10">{children}</main>
    </div>
  );
}
