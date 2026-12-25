import { cn } from "@/lib/utils";
import { formatDueDate, isOverdue } from "@/lib/format";

// column dot + name
export function StatusCell({ name, color }: { name: string; color: string | null }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-ink-muted">
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full bg-surface-4"
        style={color ? { backgroundColor: color } : undefined}
      />
      <span className="truncate">{name}</span>
    </span>
  );
}

// red once it is late, unless the work is done
export function DueDateCell({ dueDate, isDone }: { dueDate: string | null; isDone: boolean }) {
  if (!dueDate) return <span className="text-ink-subtle">No date</span>;
  const overdue = !isDone && isOverdue(dueDate);
  return (
    <span className={cn("tabular-nums", overdue ? "text-danger" : "text-ink-muted")}>
      {formatDueDate(dueDate)}
      {overdue && <span className="sr-only"> (overdue)</span>}
    </span>
  );
}
