import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/layout/avatar";
import { StatePanel } from "@/components/layout/state-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjectMembers } from "@/features/project/hooks";
import { useCurrentProject } from "@/features/project/useCurrentProject";
import { LabelChip } from "@/features/task/components/label-chip";
import { PriorityBadge } from "@/features/task/components/priority-badge";
import { DueDateCell, StatusCell } from "@/features/task/components/task-cells";
import { TaskDetailPanel } from "@/features/task/components/task-detail-panel";
import { TicketKey } from "@/features/task/components/ticket-type";
import { TaskFilterBar } from "@/features/task/components/task-filter-bar";
import { useCreateTicket } from "@/features/task/create-ticket-context";
import { P } from "@/features/rbac/permissions";
import { useCan } from "@/features/rbac/useCan";
import { useSprints } from "@/features/sprint/hooks";
import { useTasks } from "@/features/task/hooks";
import type { TaskCard, TaskFilters } from "@/features/task/types";
import { doneColumnId, fullName, matchesFilters, NO_FILTERS, PRIORITY_OPTIONS } from "@/features/task/utils";

type SortKey = "key" | "title" | "status" | "sprint" | "priority" | "points" | "assignee" | "dueDate";

const HEADERS: { key: SortKey; label: string; className?: string }[] = [
  { key: "key", label: "Number", className: "w-28" },
  { key: "title", label: "Title" },
  { key: "status", label: "Status", className: "w-36" },
  { key: "sprint", label: "Sprint", className: "w-32" },
  { key: "priority", label: "Priority", className: "w-28" },
  { key: "points", label: "Points", className: "w-20" },
  { key: "assignee", label: "Assignee", className: "w-44" },
  { key: "dueDate", label: "Due date", className: "w-32" },
];

const PRIORITY_RANK = PRIORITY_OPTIONS.map((o) => o.value);

// empty values always go last, whatever the direction
function compare(a: string | number | null, b: string | number | null, direction: 1 | -1) {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  const order = typeof a === "string" && typeof b === "string" ? a.localeCompare(b, "en", { numeric: true }) : a < b ? -1 : 1;
  return order * direction;
}

// every task of a project as a sortable table
export function ProjectListPage() {
  const project = useCurrentProject();
  const { workspaceId, projectId } = project;
  const can = useCan();
  const createTicket = useCreateTicket();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<TaskFilters>(NO_FILTERS);
  const [sort, setSort] = useState<{ key: SortKey; direction: 1 | -1 }>({ key: "status", direction: 1 });

  const { data: tasks, isPending, isError, refetch } = useTasks(workspaceId, projectId);
  const { data: sprints } = useSprints(workspaceId, projectId);
  const { data: members } = useProjectMembers(workspaceId, projectId);

  const columns = useMemo(() => project.board?.columns ?? [], [project.board]);
  const columnById = useMemo(() => new Map(columns.map((c) => [c.columnId, c])), [columns]);
  const doneId = doneColumnId(columns);

  const rows = useMemo(() => {
    const valueOf = (task: TaskCard): string | number | null => {
      switch (sort.key) {
        case "key":
          return Number(task.key.slice(task.key.lastIndexOf("-") + 1));
        case "title":
          return task.title;
        case "status":
          return columnById.get(task.columnId)?.position ?? null;
        case "sprint":
          return task.sprint?.name ?? null;
        case "points":
          return task.storyPoints;
        case "priority":
          return PRIORITY_RANK.indexOf(task.priority);
        case "assignee":
          return task.assignee ? fullName(task.assignee) : null;
        case "dueDate":
          return task.dueDate;
      }
    };
    return (tasks ?? [])
      .filter((t) => matchesFilters(t, filters))
      .sort((a, b) => compare(valueOf(a), valueOf(b), sort.direction) || a.position - b.position);
  }, [tasks, filters, sort, columnById]);

  const toggleSort = (key: SortKey) =>
    setSort((prev) => (prev.key === key ? { key, direction: prev.direction === 1 ? -1 : 1 } : { key, direction: 1 }));

  const openTask = (taskId: string) => setSearchParams({ task: taskId });

  return (
    <>
      <TaskFilterBar filters={filters} onChange={setFilters} members={members ?? []} epics={(tasks ?? []).filter((t) => t.type === "EPIC")} sprints={sprints} />

      {isError ? (
        <StatePanel
          title="Couldn't load tasks"
          description="Check your connection and try again."
          action={
            <Button className="mt-4" variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      ) : !isPending && tasks.length === 0 ? (
        <StatePanel
          title="No tasks yet"
          description="Create the first ticket of this project."
          action={
            can(P.taskCreate) && (
              <Button className="mt-4" variant="outline" onClick={() => createTicket()}>
                Create ticket
              </Button>
            )
          }
        />
      ) : !isPending && rows.length === 0 ? (
        <StatePanel title="No matching tasks" description="Change or clear the filters to see more." />
      ) : (
        <div className="relative overflow-x-auto px-3">
          <table className="w-full min-w-[62rem] table-fixed text-sm">
            <thead>
              <tr className="h-8 border-b border-hairline text-left text-xs text-ink-muted">
                {HEADERS.map(({ key, label, className }) => {
                  const active = sort.key === key;
                  const Arrow = sort.direction === 1 ? ArrowUp : ArrowDown;
                  return (
                    <th
                      key={key}
                      aria-sort={active ? (sort.direction === 1 ? "ascending" : "descending") : "none"}
                      className={cn("px-3 font-medium", className)}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(key)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-xs outline-none transition-colors duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                          active && "text-ink"
                        )}
                      >
                        {label}
                        {active && <Arrow aria-hidden="true" className="size-3" strokeWidth={2} />}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {isPending
                ? Array.from({ length: 6 }, (_, i) => (
                    <tr key={i} className="h-10 border-b border-hairline">
                      <td className="px-3"><Skeleton className="h-3 w-14" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-3/5" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-20" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-14" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-16" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-6" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-24" /></td>
                      <td className="px-3"><Skeleton className="h-3 w-12" /></td>
                    </tr>
                  ))
                : rows.map((task) => {
                    const column = columnById.get(task.columnId);
                    return (
                      <tr
                        key={task.taskId}
                        onClick={() => openTask(task.taskId)}
                        className="h-10 cursor-pointer border-b border-hairline transition-colors duration-150 hover:bg-surface-2"
                      >
                        <td className="px-3">
                          <TicketKey type={task.type} ticketKey={task.key} />
                        </td>
                        <td className="px-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openTask(task.taskId);
                              }}
                              className="truncate text-left font-medium text-ink outline-none focus-visible:underline"
                            >
                              {task.title}
                            </button>
                            {task.labels.slice(0, 2).map((label) => (
                              <span key={label.labelId} className="hidden shrink-0 xl:inline-flex">
                                <LabelChip label={label} />
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-3">
                          <StatusCell name={column?.name ?? "Unknown"} color={column?.color ?? null} />
                        </td>
                        <td className="truncate px-3">
                          {task.sprint ? (
                            <span className="text-ink-muted">{task.sprint.name}</span>
                          ) : (
                            // epics and finished tickets aren't waiting to be planned
                            task.type !== "EPIC" &&
                            task.columnId !== doneId && <span className="text-ink-subtle">Backlog</span>
                          )}
                        </td>
                        <td className="px-3">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td className="px-3 tabular-nums text-ink-muted">{task.storyPoints}</td>
                        <td className="px-3">
                          {task.assignee ? (
                            <span className="flex items-center gap-2 text-ink-muted">
                              <Avatar name={fullName(task.assignee)} src={task.assignee.avatarUrl} className="size-5" />
                              <span className="truncate">{fullName(task.assignee)}</span>
                            </span>
                          ) : (
                            <span className="text-ink-subtle">Unassigned</span>
                          )}
                        </td>
                        <td className="px-3">
                          <DueDateCell dueDate={task.dueDate} isDone={task.columnId === doneId} />
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      )}

      <TaskDetailPanel project={project} taskId={searchParams.get("task")} onOpenTask={openTask} onClose={() => setSearchParams({})} />
    </>
  );
}
