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