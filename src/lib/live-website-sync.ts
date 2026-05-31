export const LIVE_WEBSITE_SYNC_STALE_MS = 60 * 60 * 1000;

export function isWebsiteCorpusStale(
  syncedAt: string | null | undefined
): boolean {
  if (!syncedAt) return true;
  const syncedMs = new Date(syncedAt).getTime();
  if (Number.isNaN(syncedMs)) return true;
  return Date.now() - syncedMs >= LIVE_WEBSITE_SYNC_STALE_MS;
}

export function formatWebsiteSyncTime(
  syncedAt: string | null | undefined
): string | null {
  if (!syncedAt) return null;
  const date = new Date(syncedAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
