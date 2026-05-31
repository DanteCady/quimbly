"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, LogOut, Settings, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/marketing/ui/brand-logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FocusHeaderProps {
  email: string;
  fullName?: string | null;
}

function getFocusMeta(pathname: string) {
  if (pathname === "/dashboard/chatbots/new") {
    return {
      title: "New Chatbot",
      backHref: "/dashboard/chatbots",
      backLabel: "Back to chatbots",
    };
  }

  const builderMatch = pathname.match(/^\/dashboard\/chatbots\/([^/]+)\/builder$/);
  if (builderMatch) {
    return {
      title: "Chatbot Builder",
      backHref: `/dashboard/chatbots/${builderMatch[1]}`,
      backLabel: "Back to overview",
    };
  }

  const growthMatch = pathname.match(
    /^\/dashboard\/chatbots\/([^/]+)\/builder\/growth\/([^/]+)$/
  );
  if (growthMatch) {
    const titles: Record<string, string> = {
      "pre-chat": "Pre-chat form",
      "in-chat": "In-chat fallback",
      branding: "Widget branding",
      tracking: "Digital user tracking",
    };
    return {
      title: titles[growthMatch[2]] ?? "Growth feature",
      backHref: `/dashboard/chatbots/${growthMatch[1]}/builder?step=3`,
      backLabel: "Back to Appearance",
    };
  }

  return {
    title: "Dashboard",
    backHref: "/dashboard",
    backLabel: "Back to dashboard",
  };
}

export function FocusHeader({ email, fullName }: FocusHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { title, backHref, backLabel } = getFocusMeta(pathname);
  const initials = (fullName ?? email).slice(0, 2).toUpperCase();
  const displayName = fullName?.trim() || email.split("@")[0];

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b bg-card px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Link href="/dashboard" className="hidden shrink-0 sm:block" aria-label="Dashboard">
          <BrandLogo size="sidebar" linked={false} />
        </Link>
        <Button variant="ghost" size="sm" className="h-9 gap-2 px-2" asChild>
          <Link href={backHref}>
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden md:inline">{backLabel}</span>
          </Link>
        </Button>
        <h1 className="truncate text-xl font-semibold tracking-tight">{title}</h1>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="h-9 gap-2 px-2 md:px-3"
            aria-label="Account menu"
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary/10 text-xs text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden max-w-[140px] truncate text-sm font-medium md:inline">
              {displayName}
            </span>
            <ChevronDown className="hidden h-4 w-4 text-muted-foreground md:block" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end">
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium">{fullName ?? "Account"}</p>
              <p className="text-xs text-muted-foreground">{email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
            <User className="mr-2 h-4 w-4" />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={handleSignOut}
            className="text-destructive focus:text-destructive"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
