import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/layout/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { BoardColumn } from "@/features/project/types";
import { PriorityBadge } from "@/features/task/components/priority-badge";
import { PointsBadge, PointsSelect } from "@/features/task/components/story-points";
import { StatusCell } from "@/features/task/components/task-cells";
import { TicketKey } from "@/features/task/components/ticket-type";
import type { TaskCard } from "@/features/task/types";
import { fullName } from "@/features/task/utils";

const ROW = "flex h-10 items-center gap-3 bg-surface-1 px-3 text-sm";

interface RowContentProps {
  task: TaskCard;
  column: BoardColumn | undefined;
  // the title, a button inside the list
  title: React.ReactNode;
}

function RowContent({ task, column, title }: RowContentProps) {
  return (
    <>
      <TicketKey type={task.type} ticketKey={task.key} className="w-20" />
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {title}
        {task.epic && (
          <span
            title={`Epic ${task.epic.key}: ${task.epic.title}`}
            className="hidden max-w-40 shrink-0 truncate text-xs text-primary md:block"
          >
            {task.epic.title}
          </span>
        )}
      </div>
      {(task.priority === "HIGH" || task.priority === "URGENT") && <PriorityBadge priority={task.priority} />}
      <span className="hidden w-28 shrink-0 lg:block">
        <StatusCell name={column?.name ?? "Unknown"} color={column?.color ?? null} />
      </span>
      <span className="w-5 shrink-0">
        {task.assignee && (
          <Avatar name={fullName(task.assignee)} src={task.assignee.avatarUrl} className="size-5" />
        )}
      </span>
    </>
  );
}

// follows the pointer while dragging
export function BacklogRowPreview({ task, column }: { task: TaskCard; column: BoardColumn | undefined }) {
  return (
    <div className={cn(ROW, "rounded-md border border-hairline shadow-2")}>
      <RowContent
        task={task}
        column={column}
        title={<span className="truncate font-medium text-ink">{task.title}</span>}
      />
    </div>
  );
}

export interface MoveTarget {
  id: string;
  name: string;
}

interface BacklogRowProps {
  task: TaskCard;
  column: BoardColumn | undefined;
  canEdit: boolean;
  dragDisabled: boolean;
  // other sprints, or the backlog
  moveTargets: MoveTarget[];
  onOpen: () => void;
  onMove: (targetId: string) => void;
  onEstimate: (points: number | null) => void;
}

export function BacklogRow({
  task,
  column,
  canEdit,
  dragDisabled,
  moveTargets,
  onOpen,
  onMove,
  onEstimate,
}: BacklogRowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: task.taskId,
    disabled: dragDisabled,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      // the pointer drags the whole row, the keyboard drags from the title
      onPointerDown={listeners?.onPointerDown as React.PointerEventHandler | undefined}
      onClick={onOpen}
      className={cn(
        ROW,
        "transition-colors duration-150 hover:bg-surface-2",
        dragDisabled ? "cursor-pointer" : "cursor-grab",
        isDragging && "opacity-40"
      )}
    >
      <RowContent
        task={task}
        column={column}
        title={
          <button
            type="button"
            ref={setActivatorNodeRef}
            {...attributes}
            // only dragging is off, the title still opens the ticket
            aria-disabled={undefined}
            onKeyDown={(e) => {
              // Enter opens, Space picks the row up
              if (e.key !== "Enter" || isDragging) listeners?.onKeyDown?.(e);
            }}
            className="truncate rounded-xs text-left font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
          >
            {task.title}
          </button>
        }
      />

      {/* controls don't open or drag the row */}
      <div
        className="flex shrink-0 cursor-default items-center gap-1"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        {canEdit ? (
          <PointsSelect
            aria-label={`Story points of ${task.key}`}
            value={task.storyPoints}
            onChange={onEstimate}
          />
        ) : (
          <span className="flex w-10 justify-center">
            {task.storyPoints !== null && <PointsBadge points={task.storyPoints} />}
          </span>
        )}
        {canEdit && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Move ${task.key}`}
                disabled={moveTargets.length === 0}
              >
                <MoreHorizontal className="size-4 text-ink-muted" strokeWidth={1.5} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Move to</DropdownMenuLabel>
              {moveTargets.map((target) => (
                <DropdownMenuItem key={target.id} onSelect={() => onMove(target.id)}>
                  <span className="max-w-56 truncate">{target.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </li>
  );
}
