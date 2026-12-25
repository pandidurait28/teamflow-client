import { cn } from "@/lib/utils";
import type { SprintStatus } from "@/features/sprint/types";

const STYLE: Record<SprintStatus, { label: string; className: string }> = {
  PLANNED: { label: "Planned", className: "bg-surface-3 text-ink-muted" },
  ACTIVE: { label: "Active", className: "bg-success/10 text-success" },
  COMPLETED: { label: "Completed", className: "bg-info/10 text-info" },
};

export function SprintStatusBadge({ status }: { status: SprintStatus }) {
  const { label, className } = STYLE[status];
  return (
    <span
      className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-xs px-1.5 py-0.5 text-xs font-medium", className)}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
