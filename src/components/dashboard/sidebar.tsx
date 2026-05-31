"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/marketing/ui/brand-logo";
import { brand } from "@/lib/brand";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { useSidebar } from "@/components/dashboard/sidebar-context";
import { cn } from "@/lib/utils";
import { resolvePlan } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import type { PlanId } from "@/types/database";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/chatbots", label: "Chatbots", icon: Bot, tourId: "nav-chatbots" },
  { href: "/dashboard/conversations", label: "Conversations", icon: MessageSquare },
  { href: "/dashboard/leads", label: "Leads", icon: Users, tourId: "nav-leads" },
  { href: "/dashboard/unanswered", label: "Unanswered", icon: HelpCircle },
  { href: "/dashboard/resources", label: "Resource Center", icon: BookOpen },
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
  email: string;
}

export function Sidebar({ plan, email }: SidebarProps) {
  const pathname = usePathname();
  const { collapsed, toggle } = useSidebar();
  const planConfig = resolvePlan({ plan, email });

  const visibleItems = navItems.filter((item) => {
    if (!item.feature) return true;
    return planConfig[item.feature];
  });

  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-r bg-card transition-[width] duration-200 ease-in-out",
        collapsed ? "w-[4.25rem]" : "w-64"
      )}
    >
      <div className="shrink-0 border-b px-3 py-3">
        <div
          className={cn(
            "flex items-start gap-2",
            collapsed ? "flex-col items-center" : "justify-between"
          )}
        >
          <div className={cn("min-w-0", collapsed ? "flex justify-center" : "space-y-1")}>
            <BrandLogo
              size="sidebar"
              href={brand.dashboardHref}
              className={cn(collapsed && "justify-center")}
            />
            {!collapsed && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {brand.tagline}
              </p>
            )}
          </div>
          {!collapsed && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={toggle}
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>
        {collapsed && (
          <div className="mt-2 flex justify-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={toggle}
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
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
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center rounded-lg text-sm font-medium transition-colors",
                collapsed ? "justify-center px-0 py-2.5" : "gap-3 px-3 py-2.5",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      <div className={cn("shrink-0 space-y-2 border-t p-2", collapsed && "px-2")}>
        {!collapsed && (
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
        )}
        <Link
          href="/"
          title={collapsed ? "Back to homepage" : undefined}
          className={cn(
            "flex items-center rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            collapsed ? "justify-center px-0 py-2.5" : "gap-2 px-3 py-2"
          )}
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          {!collapsed && "Back to homepage"}
        </Link>
        <SignOutButton collapsed={collapsed} />
      </div>
    </aside>
  );
}
