"use client";

import { cn } from "@/lib/utils";
import { formatChatMessage } from "@/lib/format-chat-message";

interface ChatMessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  className?: string;
  style?: React.CSSProperties;
}

export function ChatMessageBubble({
  role,
  content,
  className,
  style,
}: ChatMessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div
      className={cn(
        "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
        isUser
          ? "ml-auto bg-primary text-primary-foreground"
          : "bg-muted chat-message-formatted",
        className
      )}
      style={style}
    >
      {isUser ? (
        content
      ) : (
        <div dangerouslySetInnerHTML={{ __html: formatChatMessage(content) }} />
      )}
    </div>
  );
}

export function ChatTypingIndicator({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex max-w-[85%] items-center gap-1 rounded-2xl bg-muted px-4 py-3",
        className
      )}
      aria-label="Assistant is typing"
    >
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:0ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:300ms]" />
    </div>
  );
}
