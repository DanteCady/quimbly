"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import type { Chatbot } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, generateVisitorId } from "@/lib/utils";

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
    | "business_name"
  >;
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

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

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
    <div className="flex h-[420px] flex-col overflow-hidden rounded-xl border bg-background shadow-sm">
      <div
        className="flex items-center gap-3 px-4 py-3 text-white"
        style={{ backgroundColor: chatbot.primary_color }}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm font-bold">
          {chatbot.avatar_text}
        </div>
        <div>
          <p className="text-sm font-semibold">{chatbot.business_name}</p>
          <p className="text-xs opacity-80">Online</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={cn(
              "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
              msg.role === "user"
                ? "ml-auto bg-primary text-primary-foreground"
                : "bg-muted"
            )}
          >
            {msg.content}
          </div>
        ))}
        {loading && (
          <div className="max-w-[85%] rounded-2xl bg-muted px-3 py-2 text-sm text-muted-foreground">
            Typing...
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-2 border-t p-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={chatbot.placeholder_text}
          disabled={loading}
        />
        <Button type="submit" size="icon" disabled={loading || !input.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
