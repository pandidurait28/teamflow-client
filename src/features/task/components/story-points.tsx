import { cn } from "@/lib/utils";
import { pointOptions } from "@/features/task/utils";

// small number on cards and rows
export function PointsBadge({ points, className }: { points: number; className?: string }) {
  const label = `${points} story ${points === 1 ? "point" : "points"}`;
  return (
    <span
      title={label}
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-surface-3 px-1.5 text-xs font-medium tabular-nums text-ink-muted",
        className
      )}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">{points}</span>
    </span>
  );
}

interface PointsSelectProps {
  value: number | null;
  onChange: (points: number | null) => void;
  "aria-label": string;
}

// estimate a ticket right in its row
export function PointsSelect({ value, onChange, ...props }: PointsSelectProps) {
  return (
    <select
      {...props}
      title="Story points"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      className={cn(
        "h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-surface-3 text-center text-xs font-medium tabular-nums outline-none transition-colors duration-150 [text-align-last:center] hover:bg-surface-4 focus-visible:ring-2 focus-visible:ring-primary-focus/50 pointer-coarse:h-8",
        value === null ? "text-ink-subtle" : "text-ink"
      )}
    >
      <option value="">-</option>
      {pointOptions(value).map((points) => (
        <option key={points} value={points}>
          {points}
        </option>
      ))}
    </select>
  );
}
