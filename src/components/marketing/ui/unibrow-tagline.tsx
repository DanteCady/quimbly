import { cn } from "@/lib/utils";

export function UnibrowTagline({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-q-accent md:text-base",
        className
      )}
    >
      <span
        className="h-px w-8 bg-gradient-to-r from-q-accent to-q-accent-secondary md:w-12"
        aria-hidden
      />
      {children}
      <span
        className="h-px w-8 bg-gradient-to-l from-q-accent to-q-accent-secondary md:w-12"
        aria-hidden
      />
    </p>
  );
}
