"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type ChatMsg = { role: "bot" | "user"; text: string };

export function ChatPreviewCard({
  messages,
  label = "Live preview",
  className,
}: {
  messages: readonly ChatMsg[];
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <div className={cn("gradient-border rounded-2xl p-4 shadow-xl shadow-q-purple/10 md:p-5", className)}>
      <div className="mb-4 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          {!reduce && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="text-xs font-semibold uppercase tracking-wider text-q-muted">
          {label}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={messages.map((m) => m.text).join("|")}
          className="space-y-2.5 rounded-xl bg-q-surface/80 p-4"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {messages.map((msg, i) => (
            <motion.div
              key={`${msg.role}-${i}`}
              initial={reduce ? false : { opacity: 0, x: msg.role === "user" ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
              className={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm",
                msg.role === "user"
                  ? "ml-auto rounded-br-md bg-gradient-to-r from-q-cyan to-q-purple text-white"
                  : "rounded-bl-md bg-card text-q-ink ring-1 ring-q-purple/10"
              )}
            >
              {msg.text}
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
