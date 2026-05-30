export function WidgetMockup() {
  return (
    <div className="widget-float relative w-[min(100%,300px)]">
      <div className="overflow-hidden rounded-[1.75rem] border-[3px] border-q-text-primary/10 bg-q-elevated shadow-2xl shadow-q-accent/20">
        <div className="flex items-center gap-2 bg-gradient-to-r from-q-accent to-q-accent-muted px-4 py-3 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-sm font-bold">
            Q
          </span>
          <div>
            <p className="text-sm font-semibold">Quimbly</p>
            <p className="text-[11px] opacity-80">Typically replies instantly</p>
          </div>
        </div>
        <div className="space-y-3 bg-[#f8f7fc] p-4 dark:bg-zinc-900/50">
          <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-white px-3 py-2 text-xs shadow-sm ring-1 ring-q-stroke">
            Hey! What can I help you with today?
          </div>
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-q-accent px-3 py-2 text-xs text-white">
            Do you serve the Austin area?
          </div>
          <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-white px-3 py-2 text-xs shadow-sm ring-1 ring-q-stroke">
            Yes—we cover Austin and surrounding areas. Want to book a consult?
          </div>
        </div>
        <div className="border-t border-q-stroke bg-white px-3 py-2.5">
          <div className="rounded-full bg-[#f3f1fc] px-3 py-2 text-[11px] text-q-text-tertiary">
            Ask a question...
          </div>
        </div>
      </div>
      <div className="absolute -bottom-3 -right-3 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-q-accent to-q-accent-secondary text-lg font-bold text-white shadow-lg shadow-q-accent/30">
        Q
      </div>
    </div>
  );
}
