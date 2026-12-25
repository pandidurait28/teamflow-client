import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ListChecks, MessageSquare, Paperclip, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/layout/avatar";
import { LabelChip } from "./label-chip";
import { PriorityBadge } from "./priority-badge";
import { EpicProgressBar } from "./epic-progress";
import { PointsBadge } from "./story-points";
import { TicketKey } from "./ticket-type";
import { fullName, type EpicProgress } from "@/features/task/utils";
import type { TaskCard } from "@/features/task/types";
import { formatDueDate, isOverdue } from "@/lib/format";

const MAX_LABELS = 3;

// small icon + number, e.g. 3 comments
function CardMeta({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <span title={label} className="inline-flex items-center gap-1 text-xs tabular-nums text-ink-subtle">
      <Icon aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={1.5} />
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

interface TaskCardViewProps {
  task: TaskCard;
  // done work is never overdue
  isDone?: boolean;
  // tickets done, only for epics that have some
  progress?: EpicProgress;
  className?: string;
}

// card look, also used for the drag preview
export function TaskCardView({ task, isDone = false, progress, className }: TaskCardViewProps) {
  const showPriority = task.priority === "HIGH" || task.priority === "URGENT";
  const { commentCount, attachmentCount, checklistDone, checklistTotal } = task;
  const hasCounts = commentCount > 0 || attachmentCount > 0 || checklistTotal > 0;
  const hasFooter = showPriority || !!task.dueDate || !!task.assignee || task.storyPoints !== null || hasCounts;
  const extraLabels = task.labels.length - MAX_LABELS;

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-md border border-hairline bg-surface-1 p-3 shadow-1 transition-colors duration-150 hover:bg-surface-2",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <TicketKey type={task.type} ticketKey={task.key} />
        {task.epic && (
          <span title={`Epic ${task.epic.key}: ${task.epic.title}`} className="truncate text-xs text-primary">
            {task.epic.title}
          </span>
        )}
      </div>
      <div className="text-sm font-medium break-words text-ink">{task.title}</div>
      {progress && <EpicProgressBar progress={progress} />}

      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.labels.slice(0, MAX_LABELS).map((label) => (
            <LabelChip key={label.labelId} label={label} />
          ))}
          {extraLabels > 0 && <span className="text-xs text-ink-subtle">+{extraLabels}</span>}
        </div>
      )}

      {hasFooter && (
        <div className="flex items-end justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
            {showPriority && <PriorityBadge priority={task.priority} />}
            {task.dueDate && (
              <span
                className={cn(
                  "text-xs tabular-nums",
                  !isDone && isOverdue(task.dueDate) ? "text-danger" : "text-ink-subtle"
                )}
              >
                {formatDueDate(task.dueDate)}
              </span>
            )}
            {/* wraps as one group, never a lone icon */}
            {hasCounts && (
              <span className="flex items-center gap-2.5">
                {checklistTotal > 0 && (
                  <CardMeta icon={ListChecks} label={`${checklistDone} of ${checklistTotal} checklist items done`}>
                    {checklistDone}/{checklistTotal}
                  </CardMeta>
                )}
                {commentCount > 0 && (
                  <CardMeta icon={MessageSquare} label={`${commentCount} ${commentCount === 1 ? "comment" : "comments"}`}>
                    {commentCount}
                  </CardMeta>
                )}
                {attachmentCount > 0 && (
                  <CardMeta
                    icon={Paperclip}
                    label={`${attachmentCount} ${attachmentCount === 1 ? "attachment" : "attachments"}`}
                  >
                    {attachmentCount}
                  </CardMeta>
                )}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {task.storyPoints !== null && <PointsBadge points={task.storyPoints} />}
            {task.assignee && (
              <Avatar name={fullName(task.assignee)} src={task.assignee.avatarUrl} className="size-5" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface SortableTaskCardProps {
  task: TaskCard;
  isDone: boolean;
  progress?: EpicProgress;
  disabled: boolean;
  onOpen: (taskId: string) => void;
}

export function SortableTaskCard({ task, isDone, progress, disabled, onOpen }: SortableTaskCardProps) {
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
      // only dragging is off, the card still opens
      aria-disabled={undefined}
      onKeyDown={(e) => {
        // Enter opens, Space picks the card up
        if (e.key === "Enter" && !isDragging) {
          e.preventDefault();
          onOpen(task.taskId);
          return;
        }
        listeners?.onKeyDown?.(e);
      }}
    >
      <TaskCardView task={task} isDone={isDone} progress={progress} />
    </div>
  );
}