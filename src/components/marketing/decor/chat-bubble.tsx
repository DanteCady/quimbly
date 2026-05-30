import { cn } from "@/lib/utils";

export function ChatBubble({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass-card max-w-[220px] rounded-2xl px-4 py-3 text-sm font-medium leading-snug text-q-text-primary shadow-lg",
        className
      )}
    >
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-q-accent">
        Visitor asked
      </span>
      {children}
    </div>
  );
}
