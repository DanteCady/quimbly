"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SignOutButtonProps {
  collapsed?: boolean;
  className?: string;
  variant?: "sidebar" | "ghost";
}

export function SignOutButton({
  collapsed = false,
  className,
  variant = "sidebar",
}: SignOutButtonProps) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (variant === "ghost") {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn("text-muted-foreground", className)}
        onClick={handleSignOut}
      >
        <LogOut className="mr-2 h-4 w-4" />
        Sign out
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      className={cn(
        "w-full justify-start gap-2",
        collapsed && "justify-center px-0",
        className
      )}
      onClick={handleSignOut}
      title={collapsed ? "Sign out" : undefined}
    >
      <LogOut className="h-4 w-4 shrink-0" />
      {!collapsed && <span>Sign out</span>}
    </Button>
  );
}
