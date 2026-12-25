import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BoardColumn } from "@/features/task/components/board-column";
import { TaskCardView } from "@/features/task/components/task-card";
import { TaskFilterBar } from "@/features/task/components/task-filter-bar";
import { TaskDetailPanel } from "@/features/task/components/task-detail-panel";
import { useCreateTask, useMoveTask, useTasks } from "@/features/task/hooks";
import type { TaskFilters } from "@/features/task/types";
import { boardIndex, doneColumnId, epicProgress, groupByColumn, hasActiveFilters, matchesFilters, NO_FILTERS } from "@/features/task/utils";
import { ColumnDialog } from "@/features/project/components/column-dialog";
import { ColumnMenu } from "@/features/project/components/column-menu";
import { useProjectMembers } from "@/features/project/hooks";
import { useCurrentProject } from "@/features/project/useCurrentProject";
import { P } from "@/features/rbac/permissions";
import { useCan } from "@/features/rbac/useCan";
import { SprintBar } from "@/features/sprint/components/sprint-bar";
import { useSprints } from "@/features/sprint/hooks";
import { openSprints, sprintStats } from "@/features/sprint/utils";
import { useGroupedDrag } from "@/features/task/useGroupedDrag";
import { toastError } from "@/lib/toast-error";

export function ProjectBoardPage() {
  const project = useCurrentProject();
  const { workspaceId, projectId } = project;
  const columns = useMemo(() => project.board?.columns ?? [], [project.board]);

  const [searchParams, setSearchParams] = useSearchParams();
  const openTaskId = searchParams.get("task");

  const [filters, setFilters] = useState<TaskFilters>(NO_FILTERS);
  const [addColumnOpen, setAddColumnOpen] = useState(false);

  const can = useCan();
  const canMove = can(P.taskMove);
  const canManageColumns = can(P.columnManage);
  const doneId = doneColumnId(columns);
  // with an active sprint the board shows only that sprint, until someone asks for everything
  const [showAll, setShowAll] = useState(false);

  const { data: tasks, isPending: tasksPending, isError, refetch } = useTasks(workspaceId, projectId);
  const { data: sprints, isPending: sprintsPending } = useSprints(workspaceId, projectId);
  const isPending = tasksPending || sprintsPending;
  const { data: members } = useProjectMembers(workspaceId, projectId);
  const createMutation = useCreateTask(workspaceId, projectId);
  const moveMutation = useMoveTask(workspaceId, projectId);

  const filtersActive = hasActiveFilters(filters);
  const taskById = useMemo(() => new Map((tasks ?? []).map((t) => [t.taskId, t])), [tasks]);
  const open = useMemo(() => openSprints(sprints ?? []), [sprints]);
  const activeSprint = open.find((s) => s.status === "ACTIVE");
  const scopeId = showAll ? undefined : activeSprint?.sprintId;
  const grouped = useMemo(
    () =>
      groupByColumn(
        (tasks ?? []).filter(
          (t) => (!scopeId || t.sprint?.sprintId === scopeId) && matchesFilters(t, filters)
        ),
        columns
      ),
    [tasks, filters, columns, scopeId]
  );
  const progressByEpic = useMemo(() => epicProgress(tasks ?? [], doneId), [tasks, doneId]);

  const {
    groups: columnMap,
    activeId,
    contextProps,
  } = useGroupedDrag(grouped, (taskId, columnId, ids) =>
    moveMutation.mutate(
      // the server counts every task of the column, also the ones outside the sprint
      { taskId, columnId, position: boardIndex(tasks ?? [], taskId, columnId, ids) },
      { onError: toastError("Couldn't move the task") }
    )
  );
  const activeTask = activeId ? taskById.get(activeId) : undefined;

  const createTask = (columnId: string, title: string) => {
    createMutation.mutate(
      // lands where the person is looking
      { columnId, title, sprintId: scopeId },
      { onError: toastError("Couldn't create the task") }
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
      <TaskFilterBar
        filters={filters}
        onChange={setFilters}
        members={members ?? []}
        epics={(tasks ?? []).filter((t) => t.type === "EPIC")}
        activeHint={canMove ? "Clear filters to drag cards." : undefined}
      />

      {activeSprint && tasks && (
        <SprintBar
          project={project}
          sprint={activeSprint}
          stats={sprintStats(
            tasks.filter((t) => t.sprint?.sprintId === activeSprint.sprintId),
            doneId
          )}
          planned={open.filter((s) => s.status === "PLANNED")}
          showAll={showAll}
          onShowAllChange={setShowAll}
        />
      )}

      {isError ? (
        <div className="flex flex-col items-center py-16 text-center">
          <h3 className="text-sm font-medium text-ink">Couldn't load tasks</h3>
          <p className="mt-1 max-w-xs text-xs text-ink-muted">Check your connection and try again.</p>
          <Button className="mt-4" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : isPending ? (
        <div className="relative flex items-start gap-3 overflow-x-auto p-6">
          {columns.map((column) => (
            <div key={column.columnId} className="flex w-72 shrink-0 flex-col gap-2 rounded-md bg-canvas p-2">
              <Skeleton className="mx-1 mt-1 h-3 w-24" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <DndContext {...contextProps}>
          <div className="relative flex items-start gap-3 overflow-x-auto p-6">
            {columns.map((column) => (
              <BoardColumn
                key={column.columnId}
                column={column}
                tasks={(columnMap[column.columnId] ?? []).flatMap((id) => taskById.get(id) ?? [])}
                isDone={column.columnId === doneId}
                canCreate={can(P.taskCreate)}
                progressByEpic={progressByEpic}
                menu={
                  canManageColumns && (
                    <ColumnMenu
                      project={project}
                      column={column}
                      taskCount={(tasks ?? []).filter((t) => t.columnId === column.columnId).length}
                    />
                  )
                }
                dragDisabled={filtersActive || !canMove}
                onOpenTask={openTask}
                onCreateTask={(title) => createTask(column.columnId, title)}
              />
            ))}
            {canManageColumns && (
              <Button
                variant="ghost"
                className="mt-2 w-40 justify-start text-ink-muted"
                onClick={() => setAddColumnOpen(true)}
              >
                <Plus className="size-4" strokeWidth={1.5} />
                Add column
              </Button>
            )}
          </div>

          <DragOverlay>
            {activeTask ? <TaskCardView
                task={activeTask}
                isDone={activeTask.columnId === doneId}
                progress={progressByEpic.get(activeTask.taskId)}
                className="shadow-2"
              /> : null}
          </DragOverlay>
        </DndContext>
      )}

      <ColumnDialog open={addColumnOpen} onOpenChange={setAddColumnOpen} project={project} />
      <TaskDetailPanel project={project} taskId={openTaskId} onOpenTask={openTask} onClose={closeTask} />
    </>
  );
}