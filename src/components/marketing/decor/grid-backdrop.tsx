export function GridBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--q-grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--q-grid-line)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_20%,transparent_85%)]"
      aria-hidden
    />
  );
}
