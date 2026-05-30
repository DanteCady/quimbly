"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  CreditCard,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
  Building2,
  HelpCircle,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getPlan } from "@/lib/plans";
import type { PlanId } from "@/types/database";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/chatbots", label: "Chatbots", icon: Bot, tourId: "nav-chatbots" },
  { href: "/dashboard/conversations", label: "Conversations", icon: MessageSquare },
  { href: "/dashboard/leads", label: "Leads", icon: Users, tourId: "nav-leads" },
  { href: "/dashboard/unanswered", label: "Unanswered", icon: HelpCircle },
  { href: "/dashboard/templates", label: "Templates", icon: FileText, feature: "templates" as const },
  {
    href: "/dashboard/client-workspaces",
    label: "Client Workspaces",
    icon: Building2,
    feature: "clientWorkspaces" as const,
  },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
];

interface SidebarProps {
  plan: PlanId;
}

export function Sidebar({ plan }: SidebarProps) {
  const pathname = usePathname();
  const planConfig = getPlan(plan);

  const visibleItems = navItems.filter((item) => {
    if (!item.feature) return true;
    return planConfig[item.feature];
  });

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-card">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="h-4 w-4" />
        </div>
        <span className="text-lg font-semibold tracking-tight">Quimbly</span>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {visibleItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              data-tour={item.tourId}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-4">
        <div
          data-tour="plan-summary"
          className="rounded-lg bg-gradient-to-br from-primary/10 to-transparent p-3"
        >
          <p className="text-xs font-medium text-muted-foreground">Current plan</p>
          <p className="text-sm font-semibold">{planConfig.name}</p>
          <Link
            href="/dashboard/billing"
            className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
          >
            Upgrade plan
          </Link>
        </div>
      </div>
    </aside>
  );
}
