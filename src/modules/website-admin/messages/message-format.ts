/** Gmail-style dates, in IST. Pass the request's time as `now` so renders stay pure. */

const ZONE = "Asia/Kolkata";
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const yearKey = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric" });
const time = new Intl.DateTimeFormat("en-IN", { timeZone: ZONE, hour: "numeric", minute: "2-digit", hour12: true });
const dayMonth = new Intl.DateTimeFormat("en-IN", { timeZone: ZONE, day: "numeric", month: "short" });
const shortDate = new Intl.DateTimeFormat("en-IN", { timeZone: ZONE, day: "2-digit", month: "2-digit", year: "2-digit" });
const full = new Intl.DateTimeFormat("en-IN", {
  timeZone: ZONE,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** "3:45 pm" today, "12 Dec" this year, "12/12/25" before that. */
export function formatListDate(iso: string, now: number) {
  const date = new Date(iso);
  if (dayKey.format(date) === dayKey.format(now)) return time.format(date);
  if (yearKey.format(date) === yearKey.format(now)) return dayMonth.format(date);
  return shortDate.format(date);
}

export function formatFullDate(iso: string) {
  return full.format(new Date(iso));
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase() || "?";
}

export function avatarHue(text: string) {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) hash = text.charCodeAt(index) + ((hash << 5) - hash);
  return Math.abs(hash) % 360;
}
