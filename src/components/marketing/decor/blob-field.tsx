export function BlobField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="blob blob-1 absolute -left-[20%] top-[5%] h-[min(70vw,520px)] w-[min(70vw,520px)] rounded-full bg-q-accent/30 blur-[80px]" />
      <div className="blob blob-2 absolute -right-[15%] top-[20%] h-[min(60vw,440px)] w-[min(60vw,440px)] rounded-full bg-q-accent-secondary/30 blur-[90px]" />
      <div className="blob blob-3 absolute bottom-[10%] left-[25%] h-[min(50vw,360px)] w-[min(50vw,360px)] rounded-full bg-q-accent-warm/20 blur-[70px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_-20%,var(--q-blob-wash),transparent_55%)]" />
    </div>
  );
}
