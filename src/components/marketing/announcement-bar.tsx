import Link from "next/link";

export function AnnouncementBar() {
  return (
    <div className="shimmer-bar border-b border-q-purple/10 text-center text-sm">
      <Link
        href="/signup"
        className="inline-flex items-center gap-2 px-4 py-2.5 text-q-muted transition hover:text-q-ink"
      >
        <span className="rounded-full bg-gradient-to-r from-q-cyan to-q-purple px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
          New
        </span>
        <span>
          Start free — FAQ chatbot on your site in under 5 minutes
        </span>
        <span className="gradient-text font-semibold" aria-hidden>
          →
        </span>
      </Link>
    </div>
  );
}
