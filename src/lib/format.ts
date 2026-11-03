const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const shortDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
const longDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });

// "2 hours ago", "yesterday", then "Oct 28"
export function formatRelative(iso: string): string {
  const date = new Date(iso);
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);

  if (abs < 60) return "Just now";
  if (abs < 3600) return relative.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86400) return relative.format(Math.round(diffSeconds / 3600), "hour");
  if (abs < 86400 * 7) return relative.format(Math.round(diffSeconds / 86400), "day");

  const sameYear = date.getFullYear() === new Date().getFullYear();
  return (sameYear ? shortDate : longDate).format(date);
}

// "Oct 28" or "Oct 28, 2025"
export function formatDate(iso: string): string {
  const date = new Date(iso);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return (sameYear ? shortDate : longDate).format(date);
}

// due dates are stored as midnight UTC, so format them in UTC
const dueShort = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const dueLong = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// "Nov 10" or "Nov 10, 2027"
export function formatDueDate(iso: string): string {
  const date = new Date(iso);
  const sameYear = date.getUTCFullYear() === new Date().getFullYear();
  return (sameYear ? dueShort : dueLong).format(date);
}

// past today (local day)
export function isOverdue(iso: string): boolean {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return iso.slice(0, 10) < `${now.getFullYear()}-${month}-${day}`;
}