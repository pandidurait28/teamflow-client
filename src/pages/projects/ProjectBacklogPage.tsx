import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { StatePanel } from "@/components/layout/state-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjectMembers } from "@/features/project/hooks";
import { useCurrentProject } from "@/features/project/useCurrentProject";
import { P } from "@/features/rbac/permissions";
import { useCan } from "@/features/rbac/useCan";
import { BacklogRow, BacklogRowPreview } from "@/features/sprint/components/backlog-row";
import { BacklogSection } from "@/features/sprint/components/backlog-section";
import { CompletedSprints } from "@/features/sprint/components/completed-sprints";
import { SprintActions } from "@/features/sprint/components/sprint-actions";
import { SprintStatusBadge } from "@/features/sprint/components/sprint-status";
import { useCreateSprint, useSprints } from "@/features/sprint/hooks";
import { BACKLOG, groupBySprint, openSprints, sprintDates, sprintStats } from "@/features/sprint/utils";
import { TaskDetailPanel } from "@/features/task/components/task-detail-panel";
import { TaskFilterBar } from "@/features/task/components/task-filter-bar";
import { useCreateTask, useEstimateTask, usePlanTask, useTasks } from "@/features/task/hooks";
import type { TaskFilters } from "@/features/task/types";
import { useGroupedDrag } from "@/features/task/useGroupedDrag";
import { doneColumnId, hasActiveFilters, matchesFilters, NO_FILTERS } from "@/features/task/utils";
import { toastError } from "@/lib/toast-error";

// plan tickets into sprints, everything else waits in the backlog
export function ProjectBacklogPage() {
  const project = useCurrentProject();
  const { workspaceId, projectId } = project;
  const can = useCan();
  const canEdit = can(P.taskUpdate);
  const canManage = can(P.sprintManage);

  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<TaskFilters>(NO_FILTERS);

  const tasksQuery = useTasks(workspaceId, projectId);
  const sprintsQuery = useSprints(workspaceId, projectId);
  const tasks = tasksQuery.data;
  const sprints = sprintsQuery.data;
  const { data: members } = useProjectMembers(workspaceId, projectId);

  const createSprintMutation = useCreateSprint(workspaceId, projectId);
  const createTaskMutation = useCreateTask(workspaceId, projectId);
  const planMutation = usePlanTask(workspaceId, projectId);
  const estimateMutation = useEstimateTask(workspaceId, projectId);

  const columns = useMemo(() => project.board?.columns ?? [], [project.board]);
  const columnById = useMemo(() => new Map(columns.map((c) => [c.columnId, c])), [columns]);
  const doneId = doneColumnId(columns);

  const open = useMemo(() => openSprints(sprints ?? []), [sprints]);
  const taskById = useMemo(() => new Map((tasks ?? []).map((t) => [t.taskId, t])), [tasks]);
  const saved = useMemo(
    () => groupBySprint((tasks ?? []).filter((t) => matchesFilters(t, filters)), open, doneId),
    [tasks, filters, open, doneId]
  );

  const plan = (taskId: string, targetId: string, beforeTaskId: string | null) => {
    const sprint = open.find((s) => s.sprintId === targetId);
    planMutation.mutate(
      { taskId, sprint: sprint ? { sprintId: sprint.sprintId, name: sprint.name } : null, beforeTaskId },
      { onError: toastError("Couldn't move the ticket") }
    );
  };

  const { groups, activeId, contextProps } = useGroupedDrag(saved, (taskId, groupId, ids) =>
    plan(taskId, groupId, ids[ids.indexOf(taskId) + 1] ?? null)
  );

  const openTask = (taskId: string) => setSearchParams({ task: taskId });
  const createTask = (sprintId: string | null, title: string) =>
    createTaskMutation.mutate(
      { columnId: columns[0].columnId, title, sprintId },
      { onError: toastError("Couldn't create the ticket") }
    );
  const createSprint = () =>
    createSprintMutation.mutate(undefined, { onError: toastError("Couldn't create the sprint") });

  const activeTask = activeId ? taskById.get(activeId) : undefined;
  const isFiltered = hasActiveFilters(filters);

  // shared by the sprints and the backlog
  const sectionProps = (groupId: string) => {
    const rows = (groups[groupId] ?? []).flatMap((id) => taskById.get(id) ?? []);
    const targets = [
      ...open.map((s) => ({ id: s.sprintId, name: s.name })),
      { id: BACKLOG, name: "Backlog" },
    ].filter((target) => target.id !== groupId);
    return {
      id: groupId,
      stats: sprintStats(rows, doneId),
      taskIds: rows.map((t) => t.taskId),
      onCreateTask:
        can(P.taskCreate) && columns.length > 0
          ? (title: string) => createTask(groupId === BACKLOG ? null : groupId, title)
          : undefined,
      children: rows.map((task) => (
        <BacklogRow
          key={task.taskId}
          task={task}
          column={columnById.get(task.columnId)}
          canEdit={canEdit}
          dragDisabled={!canEdit || isFiltered}
          moveTargets={targets}
          onOpen={() => openTask(task.taskId)}
          onMove={(targetId) => plan(task.taskId, targetId, null)}
          onEstimate={(storyPoints) =>
            estimateMutation.mutate(
              { taskId: task.taskId, storyPoints },
              { onError: toastError("Couldn't save the estimate") }
            )
          }
        />
      )),
    };
  };

  const isError = tasksQuery.isError || sprintsQuery.isError;

  return (
    <>
      <TaskFilterBar
        filters={filters}
        onChange={setFilters}
        members={members ?? []}
        epics={(tasks ?? []).filter((t) => t.type === "EPIC")}
        activeHint={canEdit ? "Clear filters to drag tickets." : undefined}
        actions={
          canManage && (
            <Button variant="outline" loading={createSprintMutation.isPending} onClick={createSprint}>
              <Plus className="size-4" strokeWidth={1.5} />
              Create sprint
            </Button>
          )
        }
      />

      {isError ? (
        <StatePanel
          title="Couldn't load the backlog"
          description="Check your connection and try again."
          action={
            <Button
              className="mt-4"
              variant="outline"
              onClick={() => {
                void tasksQuery.refetch();
                void sprintsQuery.refetch();
              }}
            >
              Try again
            </Button>
          }
        />
      ) : !tasks || !sprints ? (
        <div className="flex flex-col gap-4 p-6">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <div className="flex flex-col gap-4 p-3">
          <DndContext {...contextProps}>
            {open.map((sprint) => {
              const section = sectionProps(sprint.sprintId);
              const dates = sprintDates(sprint);
              return (
                <BacklogSection
                  key={sprint.sprintId}
                  {...section}
                  title={sprint.name}
                  badge={<SprintStatusBadge status={sprint.status} />}
                  details={
                    <>
                      {dates && <span className="text-xs text-ink-muted">{dates}</span>}
                      {sprint.goal && (
                        <span title={sprint.goal} className="min-w-0 max-w-md truncate text-xs text-ink-muted">
                          {sprint.goal}
                        </span>
                      )}
                    </>
                  }
                  emptyText={isFiltered ? "No matching tickets" : "Drag tickets here to plan this sprint"}
                  actions={
                    canManage && (
                      <SprintActions
                        project={project}
                        sprint={sprint}
                        // counts every ticket, also the ones a filter hides
                        stats={sprintStats(
                          tasks.filter((t) => t.sprint?.sprintId === sprint.sprintId),
                          doneId
                        )}
                        sprints={open}
                      />
                    )
                  }
                />
              );
            })}
            <BacklogSection
              {...sectionProps(BACKLOG)}
              title="Backlog"
              emptyText={isFiltered ? "No matching tickets" : "Nothing is waiting to be planned"}
            />
            <DragOverlay>
              {activeTask && (
                <BacklogRowPreview task={activeTask} column={columnById.get(activeTask.columnId)} />
              )}
            </DragOverlay>
          </DndContext>

          <CompletedSprints sprints={sprints.filter((s) => s.status === "COMPLETED").reverse()} />
        </div>
      )}

      <TaskDetailPanel
        project={project}
        taskId={searchParams.get("task")}
        onOpenTask={openTask}
        onClose={() => setSearchParams({})}
      />
    </>
  );
}
