import { cn } from "@/lib/utils";
import { PRIORITY_LABEL } from "@/features/task/utils";
import type { TaskPriority } from "@/features/task/types";

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  LOW: "bg-surface-3 text-ink-muted",
  MEDIUM: "bg-info/10 text-info",
  HIGH: "bg-warning/10 text-warning",
  URGENT: "bg-danger/10 text-danger",
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xs px-1.5 py-0.5 text-xs font-medium",
        PRIORITY_STYLE[priority]
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}