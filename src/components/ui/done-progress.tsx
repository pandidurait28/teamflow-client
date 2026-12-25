import { cn } from "@/lib/utils";

interface DoneProgressProps {
  done: number;
  total: number;
  unit: string;
  // "8/21 points" instead of "8/21"
  showUnit?: boolean;
  className?: string;
}

// bar + "2/5"
export function DoneProgress({ done, total, unit, showUnit = false, className }: DoneProgressProps) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        role="progressbar"
        aria-label={`${done} of ${total} ${unit} done`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1 flex-1 overflow-hidden rounded-full bg-surface-3"
      >
        <div
          className={cn("h-full rounded-full", percent === 100 ? "bg-success" : "bg-primary")}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span aria-hidden="true" className="text-xs whitespace-nowrap tabular-nums text-ink-subtle">
        {done}/{total}
        {showUnit && ` ${unit}`}
      </span>
    </div>
  );
}
