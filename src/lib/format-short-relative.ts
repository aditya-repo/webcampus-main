const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

/** Relative label for the last 24 hours only; omit once the calendar date is enough context. */
export function formatShortRelative(iso: string, nowMs = Date.now()): string | null {
  const atMs = new Date(iso).getTime();
  if (!Number.isFinite(atMs)) return null;

  const elapsed = nowMs - atMs;
  if (elapsed < 0) return null;
  if (elapsed >= MS_PER_DAY) return null;

  const minutes = Math.floor(elapsed / MS_PER_MINUTE);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(elapsed / MS_PER_HOUR);
  return `${hours} hr${hours === 1 ? "" : "s"} ago`;
}
