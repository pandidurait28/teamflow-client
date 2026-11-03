import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { QuickAddTask } from "@/features/task/components/quick-add-task";
import { SortableTaskCard } from "@/features/task/components/task-card";
import type { BoardColumn as BoardColumnType } from "@/features/project/types";
import type { TaskCard } from "@/features/task/types";

interface BoardColumnProps {
  column: BoardColumnType;
  tasks: TaskCard[];
  dragDisabled: boolean;
  onOpenTask: (taskId: string) => void;
  onCreateTask: (title: string) => void;
}

export function BoardColumn({ column, tasks, dragDisabled, onOpenTask, onCreateTask }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.columnId });

  return (
    <section aria-label={column.name} className="flex w-72 shrink-0 flex-col gap-3 rounded-md bg-canvas p-2">
      <header className="flex items-center gap-2 px-1 pt-1">
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-surface-4"
          style={column.color ? { backgroundColor: column.color } : undefined}
        />
        <h2 className="truncate text-sm font-medium text-ink">{column.name}</h2>
        <span className="text-xs tabular-nums text-ink-subtle">{tasks.length}</span>
      </header>

      <SortableContext items={tasks.map((t) => t.taskId)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex flex-col gap-2">
          {tasks.map((task) => (
            <SortableTaskCard key={task.taskId} task={task} disabled={dragDisabled} onOpen={onOpenTask} />
          ))}
          {tasks.length === 0 && (
            <div
              className={cn(
                "flex h-20 items-center justify-center rounded-md border border-dashed border-hairline-strong transition-colors duration-150",
                isOver && "border-ink-subtle bg-surface-2"
              )}
            >
              <span className="text-xs text-ink-subtle">No tasks</span>
            </div>
          )}
        </div>
      </SortableContext>

      <QuickAddTask onCreate={onCreateTask} />
    </section>
  );
}