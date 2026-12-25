import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { QuickAddTask } from "./quick-add-task";
import { SortableTaskCard } from "./task-card";
import type { BoardColumn as BoardColumnType } from "@/features/project/types";
import type { TaskCard } from "@/features/task/types";
import type { EpicProgress } from "@/features/task/utils";

interface BoardColumnProps {
  column: BoardColumnType;
  tasks: TaskCard[];
  // last column of the board, its tasks count as done
  isDone: boolean;
  canCreate: boolean;
  // by task id of the epic
  progressByEpic: Map<string, EpicProgress>;
  // column actions, only for people who manage columns
  menu?: React.ReactNode;
  dragDisabled: boolean;
  onOpenTask: (taskId: string) => void;
  onCreateTask: (title: string) => void;
}

export function BoardColumn({
  column,
  tasks,
  isDone,
  canCreate,
  progressByEpic,
  menu,
  dragDisabled,
  onOpenTask,
  onCreateTask,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.columnId });

  return (
    <section ref={setNodeRef} aria-label={column.name} className="flex w-72 shrink-0 flex-col gap-3 rounded-md bg-canvas p-2">
      <header className="flex h-7 items-center gap-2 pl-1">
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-surface-4"
          style={column.color ? { backgroundColor: column.color } : undefined}
        />
        <h2 className="truncate text-sm font-medium text-ink">{column.name}</h2>
        <span className="text-xs tabular-nums text-ink-subtle">{tasks.length}</span>
        {menu && <div className="ml-auto">{menu}</div>}
      </header>

      <SortableContext items={tasks.map((t) => t.taskId)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-2">
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.taskId}
              task={task}
              isDone={isDone}
              progress={progressByEpic.get(task.taskId)}
              disabled={dragDisabled}
              onOpen={onOpenTask}
            />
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

      {canCreate && <QuickAddTask onCreate={onCreateTask} />}
    </section>
  );
}