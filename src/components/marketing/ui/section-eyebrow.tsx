export function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-q-accent/15 bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-q-accent shadow-sm shadow-q-accent/5">
      <span className="h-1.5 w-1.5 rounded-full bg-q-accent" aria-hidden />
      {children}
    </p>
  );
}
