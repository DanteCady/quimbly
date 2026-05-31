"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import type { Chatbot } from "@/types/database";
import {
  ChatMessageBubble,
  ChatTypingIndicator,
} from "@/components/chatbot/chat-message-bubble";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { generateVisitorId } from "@/lib/utils";
import {
  DEFAULT_WIDGET_MESSAGES_BACKGROUND,
  DEFAULT_WIDGET_PANEL_BACKGROUND,
  DEFAULT_WIDGET_PRIMARY_COLOR,
  resolveUserBubbleColor,
} from "@/lib/widget-theme";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatPreviewProps {
  chatbot: Pick<
    Chatbot,
    | "id"
    | "welcome_message"
    | "placeholder_text"
    | "primary_color"
    | "avatar_text"
    | "logo_url"
    | "business_name"
  > & {
    user_bubble_color?: string;
    panel_background?: string;
    messages_background?: string;
  };
}

function WidgetAvatar({
  logoUrl,
  avatarText,
  primaryColor,
  className,
}: {
  logoUrl?: string | null;
  avatarText: string;
  primaryColor: string;
  className?: string;
}) {
  if (logoUrl) {
    return (
      <div className={className}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt="" className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{ backgroundColor: primaryColor }}
    >
      {avatarText}
    </div>
  );
}

export function ChatPreview({ chatbot }: ChatPreviewProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: chatbot.welcome_message },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string>();
  const visitorId = useRef(generateVisitorId());
  const scrollRef = useRef<HTMLDivElement>(null);

  const primaryColor = chatbot.primary_color || DEFAULT_WIDGET_PRIMARY_COLOR;
  const userBubbleColor = resolveUserBubbleColor(
    primaryColor,
    chatbot.user_bubble_color ?? null
  );
  const panelBackground =
    chatbot.panel_background ?? DEFAULT_WIDGET_PANEL_BACKGROUND;
  const messagesBackground =
    chatbot.messages_background ?? DEFAULT_WIDGET_MESSAGES_BACKGROUND;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, loading]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatbotId: chatbot.id,
          message: text,
          visitorId: visitorId.current,
          conversationId,
          mode: "preview",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="flex h-[420px] flex-col overflow-hidden rounded-xl border shadow-sm"
      style={{
        backgroundColor: panelBackground,
        color: "#18181b",
        colorScheme: "light",
      }}
    >
      <div
        className="flex items-center gap-3 px-4 py-3 text-white"
        style={{ backgroundColor: primaryColor }}
      >
        <WidgetAvatar
          logoUrl={chatbot.logo_url}
          avatarText={chatbot.avatar_text}
          primaryColor={primaryColor}
          className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-white/20 text-sm font-bold text-white"
        />
        <div>
          <p className="text-sm font-semibold">{chatbot.business_name}</p>
          <p className="text-xs opacity-80">Online</p>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto p-4"
        style={{ backgroundColor: messagesBackground }}
      >
        {messages.map((msg, i) => (
          <ChatMessageBubble
            key={i}
            role={msg.role}
            content={msg.content}
            className={
              msg.role === "user"
                ? "border-0 text-white"
                : "border border-border/60 bg-white text-zinc-900"
            }
            style={
              msg.role === "user"
                ? { backgroundColor: userBubbleColor }
                : undefined
            }
          />
        ))}
        {loading && (
          <ChatTypingIndicator className="border border-border/60 bg-white" />
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="flex gap-2 border-t p-3"
        style={{ backgroundColor: panelBackground }}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={chatbot.placeholder_text}
          disabled={loading}
          className="bg-white text-zinc-900 placeholder:text-zinc-500"
        />
        <Button
          type="submit"
          size="icon"
          disabled={loading || !input.trim()}
          style={{ backgroundColor: primaryColor }}
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
