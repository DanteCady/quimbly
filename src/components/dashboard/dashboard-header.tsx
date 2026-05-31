"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/dashboard/header";

const titles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/chatbots": "Chatbots",
  "/dashboard/conversations": "Conversations",
  "/dashboard/leads": "Leads",
  "/dashboard/unanswered": "Unanswered Questions",
  "/dashboard/resources": "Resource Center",
  "/dashboard/templates": "Templates",
  "/dashboard/clients": "Clients",
  "/dashboard/client-workspaces": "Clients",
  "/dashboard/settings": "Settings",
  "/dashboard/billing": "Billing",
  "/dashboard/onboarding": "Welcome",
};

function getTitle(pathname: string): string {
  if (titles[pathname]) return titles[pathname];
  if (pathname.includes("/builder")) return "Chatbot Builder";
  if (pathname.includes("/embed")) return "Embed Code";
  if (pathname.match(/\/chatbots\/[^/]+$/)) return "Chatbot Overview";
  if (pathname.includes("/chatbots/new")) return "New Chatbot";
  if (pathname.includes("/templates/new")) return "New Template";
  if (pathname.match(/\/conversations\/[^/]+$/)) return "Conversation";
  if (pathname.match(/\/clients\/[^/]+$/)) return "Client Details";
  if (pathname.match(/\/templates\/[^/]+$/)) return "Template Details";
  return "Dashboard";
}

interface DashboardHeaderProps {
  email: string;
  fullName?: string | null;
}

export function DashboardHeader({ email, fullName }: DashboardHeaderProps) {
  const pathname = usePathname();
  const title = getTitle(pathname);

  return <Header title={title} email={email} fullName={fullName} />;
}
