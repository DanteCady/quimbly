import type { Chatbot } from "@/types/database";
import Link from "next/link";
import { Bot, Code, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/utils";

interface ChatbotCardProps {
  chatbot: Chatbot;
}

export function ChatbotCard({ chatbot }: ChatbotCardProps) {
  return (
    <Card className="group transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white"
              style={{ backgroundColor: chatbot.primary_color }}
            >
              {chatbot.avatar_text}
            </div>
            <div>
              <CardTitle className="text-base">{chatbot.name}</CardTitle>
              <CardDescription>{chatbot.business_name}</CardDescription>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/chatbots/${chatbot.id}`}>
                  <Bot className="mr-2 h-4 w-4" />
                  Overview
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/chatbots/${chatbot.id}/builder`}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/dashboard/chatbots/${chatbot.id}/embed`}>
                  <Code className="mr-2 h-4 w-4" />
                  Embed
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <Badge variant={chatbot.status === "live" ? "success" : "secondary"}>
            {chatbot.status === "live" ? "Live" : "Draft"}
          </Badge>
          <span className="text-xs text-muted-foreground">
            Updated {formatDate(chatbot.updated_at)}
          </span>
        </div>
        <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
          <Link href={`/dashboard/chatbots/${chatbot.id}`}>Manage</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
