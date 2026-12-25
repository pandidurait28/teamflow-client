import { useId, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { QuickAddTask } from "@/features/task/components/quick-add-task";
import { plural, type SprintStats } from "@/features/sprint/utils";

interface BacklogSectionProps {
  // sprint id, or the backlog key
  id: string;
  title: string;
  badge?: React.ReactNode;
  // dates and goal
  details?: React.ReactNode;
  stats: SprintStats;
  actions?: React.ReactNode;
  taskIds: string[];
  emptyText: string;
  // rows of this section, in the order of taskIds
  children: React.ReactNode;
  onCreateTask?: (title: string) => void;
}

// one sprint or the backlog, tickets can be dropped on it
export function BacklogSection({
  id,
  title,
  badge,
  details,
  stats,
  actions,
  taskIds,
  emptyText,
  children,
  onCreateTask,
}: BacklogSectionProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const [open, setOpen] = useState(true);
  const contentId = useId();

  return (
    <section ref={setNodeRef} aria-label={title} className="flex flex-col gap-2 rounded-md bg-canvas p-2">
      <header className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 pl-1">
        <h2 className="min-w-0">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={contentId}
            onClick={() => setOpen(!open)}
            className="flex max-w-full items-center gap-1.5 rounded-xs text-sm font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
          >
            <ChevronDown
              aria-hidden="true"
              className={cn("size-4 shrink-0 text-ink-subtle transition-transform duration-150", !open && "-rotate-90")}
              strokeWidth={1.5}
            />
            <span className="truncate">{title}</span>
          </button>
        </h2>
        {badge}
        <span className="text-xs tabular-nums text-ink-subtle">{plural(stats.count, "ticket")}</span>
        {details}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs tabular-nums text-ink-muted">
            {stats.donePoints > 0 ? `${stats.donePoints} of ${stats.points} points done` : plural(stats.points, "point")}
          </span>
          {actions}
        </div>
      </header>

      {open && (
        <div id={contentId} className="flex flex-col gap-1">
          <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
            <div>
              {taskIds.length > 0 ? (
                <ul className="divide-y divide-hairline overflow-hidden rounded-md border border-hairline">
                  {children}
                </ul>
              ) : (
                <div
                  className={cn(
                    "flex h-14 items-center justify-center rounded-md border border-dashed border-hairline-strong px-4 text-center text-xs text-ink-subtle transition-colors duration-150",
                    isOver && "border-ink-subtle bg-surface-2"
                  )}
                >
                  {emptyText}
                </div>
              )}
            </div>
          </SortableContext>
          {onCreateTask && <QuickAddTask onCreate={onCreateTask} />}
        </div>
      )}
    </section>
  );
}
