const PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const display = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });

const pad = (n: number) => String(n).padStart(2, "0");

export function parseDateValue(value: string): Date | undefined {
  const match = PATTERN.exec(value);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);

  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return undefined;
  }
  return date;
}

export function toDateValue(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDateValue(date: Date): string {
  return display.format(date);
}