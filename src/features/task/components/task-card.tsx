import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/layout/avatar";
import { LabelChip } from "@/features/task/components/label-chip";
import { PriorityBadge } from "@/features/task/components/priority-badge";
import { fullName } from "@/features/task/utils";
import type { TaskCard } from "@/features/task/types";
import { formatDueDate, isOverdue } from "@/lib/format";

const MAX_LABELS = 3;

// card look, also used for the drag preview
export function TaskCardView({ task, className }: { task: TaskCard; className?: string }) {
  const showPriority = task.priority === "HIGH" || task.priority === "URGENT";
  const hasFooter = showPriority || !!task.dueDate || !!task.assignee;
  const extraLabels = task.labels.length - MAX_LABELS;

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-md border border-hairline bg-surface-1 p-3 shadow-1 transition-colors duration-150 hover:bg-surface-2",
        className
      )}
    >
      <div className="text-sm font-medium break-words text-ink">{task.title}</div>

      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.labels.slice(0, MAX_LABELS).map((label) => (
            <LabelChip key={label.labelId} label={label} />
          ))}
          {extraLabels > 0 && <span className="text-xs text-ink-subtle">+{extraLabels}</span>}
        </div>
      )}

      {hasFooter && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {showPriority && <PriorityBadge priority={task.priority} />}
            {task.dueDate && (
              <span
                className={cn(
                  "text-xs tabular-nums",
                  isOverdue(task.dueDate) ? "text-danger" : "text-ink-subtle"
                )}
              >
                {formatDueDate(task.dueDate)}
              </span>
            )}
          </div>
          {task.assignee && (
            <Avatar
              name={fullName(task.assignee)}
              src={task.assignee.avatarUrl}
              className="size-5"
            />
          )}
        </div>
      )}
    </div>
  );
}

interface SortableTaskCardProps {
  task: TaskCard;
  disabled: boolean;
  onOpen: (taskId: string) => void;
}

export function SortableTaskCard({ task, disabled, onOpen }: SortableTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.taskId,
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50",
        disabled ? "cursor-pointer" : "cursor-grab",
        isDragging && "opacity-40"
      )}
      onClick={() => onOpen(task.taskId)}
      {...attributes}
      {...listeners}
    >
      <TaskCardView task={task} />
    </div>
  );
}