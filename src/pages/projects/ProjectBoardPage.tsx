import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { toast } from "sonner";
import { SelectField } from "@/components/fields/selectfield";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BoardColumn } from "@/features/task/components/board-column";
import { TaskCardView } from "@/features/task/components/task-card";
import { TaskDetailPanel } from "@/features/task/components/task-detail-panel";
import { useCreateTask, useMoveTask, useTasks } from "@/features/task/hooks";
import type { TaskFilters } from "@/features/task/types";
import { fullName, groupByColumn, hasActiveFilters, matchesFilters, PRIORITY_OPTIONS } from "@/features/task/utils";
import { useProjectMembers } from "@/features/project/hooks";
import { useCurrentProject } from "@/features/project/useCurrentProject";
import type { ApiClientError } from "@/api/axiosInstance";

type ColumnMap = Record<string, string[]>;

// find which column holds an id (a column id itself counts)
const findContainer = (id: string, map: ColumnMap) =>
  id in map ? id : Object.keys(map).find((key) => map[key].includes(id));

export function ProjectBoardPage() {
  const project = useCurrentProject();
  const { workspaceId, projectId } = project;
  const columns = useMemo(() => project.board?.columns ?? [], [project.board]);

  const [searchParams, setSearchParams] = useSearchParams();
  const openTaskId = searchParams.get("task");

  const [filters, setFilters] = useState<TaskFilters>({ assignee: "", priority: "" });
  // column order while a card is being dragged
  const [draft, setDraft] = useState<ColumnMap | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const { data: tasks, isPending, isError, refetch } = useTasks(workspaceId, projectId);
  const { data: members } = useProjectMembers(workspaceId, projectId);
  const createMutation = useCreateTask(workspaceId, projectId);
  const moveMutation = useMoveTask(workspaceId, projectId);

  const filtersActive = hasActiveFilters(filters);
  const taskById = useMemo(() => new Map((tasks ?? []).map((t) => [t.taskId, t])), [tasks]);
  const grouped = useMemo(
    () => groupByColumn((tasks ?? []).filter((t) => matchesFilters(t, filters)), columns),
    [tasks, filters, columns]
  );
  const columnMap = draft ?? grouped;
  const activeTask = activeId ? taskById.get(activeId) : undefined;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveId(String(active.id));
    setDraft(grouped);
  };

  // while dragging, move the card into the column it is over
  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over || !draft) return;
    const activeKey = String(active.id);
    const from = findContainer(activeKey, draft);
    const to = findContainer(String(over.id), draft);
    if (!from || !to || from === to) return;

    const overItems = draft[to];
    const overIndex = overItems.indexOf(String(over.id));
    const translated = active.rect.current.translated;
    const isBelow = !!translated && translated.top > over.rect.top + over.rect.height;
    const index = overIndex >= 0 ? overIndex + (isBelow ? 1 : 0) : overItems.length;

    setDraft({
      ...draft,
      [from]: draft[from].filter((id) => id !== activeKey),
      [to]: [...overItems.slice(0, index), activeKey, ...overItems.slice(index)],
    });
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const id = String(active.id);
    let final = draft;

    // same column: reorder
    if (over && draft) {
      const from = findContainer(id, draft);
      const to = findContainer(String(over.id), draft);
      if (from && to && from === to) {
        const oldIndex = draft[from].indexOf(id);
        const newIndex = draft[to].indexOf(String(over.id));
        if (newIndex >= 0 && oldIndex !== newIndex) {
          final = { ...draft, [to]: arrayMove(draft[to], oldIndex, newIndex) };
        }
      }
    }

    setActiveId(null);
    setDraft(null);
    if (!final) return;

    const columnId = findContainer(id, final);
    const original = taskById.get(id);
    if (!columnId || !original) return;

    const position = final[columnId].indexOf(id);
    // dropped where it started
    if (original.columnId === columnId && grouped[columnId]?.indexOf(id) === position) return;

    moveMutation.mutate(
      { taskId: id, columnId, position },
      {
        onError: (err: ApiClientError) =>
          toast.error("Couldn't move the task", {
            description: err.message || "Check your connection and try again.",
          }),
      }
    );
  };

  const handleDragCancel = () => {
    setActiveId(null);
    setDraft(null);
  };

  const createTask = (columnId: string, title: string) => {
    createMutation.mutate(
      { columnId, title },
      {
        onError: (err: ApiClientError) =>
          toast.error("Couldn't create the task", {
            description: err.message || "Check your connection and try again.",
          }),
      }
    );
  };

  const openTask = (taskId: string) => setSearchParams({ task: taskId });
  const closeTask = () => setSearchParams({});

  if (!project.board) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <h3 className="text-sm font-medium text-ink">This project has no board</h3>
        <p className="mt-1 max-w-xs text-xs text-ink-muted">Create a new project to get a default board.</p>
      </div>
    );
  }

  return (
    <>
      {/* filters */}
      <div className="flex h-10 items-center gap-2 border-b border-hairline px-6">
        <div className="w-40">
          <SelectField
            aria-label="Filter by assignee"
            className="h-8"
            value={filters.assignee}
            onChange={(e) => setFilters((f) => ({ ...f, assignee: e.target.value }))}
          >
            <option value="">Any assignee</option>
            <option value="unassigned">Unassigned</option>
            {(members ?? []).map((m) => (
              <option key={m.userId} value={m.userId}>
                {fullName(m)}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="w-36">
          <SelectField
            aria-label="Filter by priority"
            className="h-8"
            value={filters.priority}
            onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value as TaskFilters["priority"] }))}
          >
            <option value="">Any priority</option>
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </div>
        {filtersActive && (
          <>
            <Button variant="ghost" onClick={() => setFilters({ assignee: "", priority: "" })}>
              Clear filters
            </Button>
            <span className="text-xs text-ink-subtle">Clear filters to drag cards.</span>
          </>
        )}
      </div>

      {isError ? (
        <div className="flex flex-col items-center py-16 text-center">
          <h3 className="text-sm font-medium text-ink">Couldn't load tasks</h3>
          <p className="mt-1 max-w-xs text-xs text-ink-muted">Check your connection and try again.</p>
          <Button className="mt-4" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : isPending ? (
        <div className="flex items-start gap-3 overflow-x-auto p-6">
          {columns.map((column) => (
            <div key={column.columnId} className="flex w-72 shrink-0 flex-col gap-2 rounded-md bg-canvas p-2">
              <Skeleton className="mx-1 mt-1 h-3 w-24" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="flex items-start gap-3 overflow-x-auto p-6">
            {columns.map((column) => (
              <BoardColumn
                key={column.columnId}
                column={column}
                tasks={(columnMap[column.columnId] ?? []).flatMap((id) => taskById.get(id) ?? [])}
                dragDisabled={filtersActive}
                onOpenTask={openTask}
                onCreateTask={(title) => createTask(column.columnId, title)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? <TaskCardView task={activeTask} className="shadow-2" /> : null}
          </DragOverlay>
        </DndContext>
      )}

      <TaskDetailPanel project={project} taskId={openTaskId} onClose={closeTask} />
    </>
  );
}