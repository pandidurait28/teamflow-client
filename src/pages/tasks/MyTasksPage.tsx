import { useSearchParams } from "react-router";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";
import { StatePanel } from "@/components/layout/state-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyTasks } from "@/features/overview/hooks";
import type { MyTasksView, TaskListItem } from "@/features/overview/types";
import { groupByDue } from "@/features/overview/utils";
import { useProject } from "@/features/project/hooks";
import { PriorityBadge } from "@/features/task/components/priority-badge";
import { DueDateCell, StatusCell } from "@/features/task/components/task-cells";
import { TicketKey } from "@/features/task/components/ticket-type";
import { TaskDetailPanel } from "@/features/task/components/task-detail-panel";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";

const VIEWS: { value: MyTasksView; label: string; emptyTitle: string; emptyText: string }[] = [
  {
    value: "assigned",
    label: "Assigned to me",
    emptyTitle: "You're all caught up",
    emptyText: "Tasks assigned to you in any project show up here, sorted by due date.",
  },
  {
    value: "created",
    label: "Created by me",
    emptyTitle: "No open tasks created by you",
    emptyText: "Tasks you create stay here until they reach the last column of their board.",
  },
  {
    value: "done",
    label: "Done",
    emptyTitle: "Nothing done yet",
    emptyText: "Your tasks move here when they reach the last column of their board.",
  },
];

function TaskRow({ task, onOpen }: { task: TaskListItem; onOpen: () => void }) {
  return (
    <tr
      onClick={onOpen}
      className="h-10 cursor-pointer border-b border-hairline transition-colors duration-150 hover:bg-surface-2"
    >
      <td className="px-3">
        <TicketKey type={task.type} ticketKey={task.key} />
      </td>
      <td className="px-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          className="block max-w-full truncate text-left font-medium text-ink outline-none focus-visible:underline"
        >
          {task.title}
        </button>
      </td>
      <td className="truncate px-3 text-ink-muted">{task.project.name}</td>
      <td className="px-3">
        <StatusCell name={task.column.name} color={task.column.color} />
      </td>
      <td className="px-3">
        <PriorityBadge priority={task.priority} />
      </td>
      <td className="px-3">
        <DueDateCell dueDate={task.dueDate} isDone={task.isDone} />
      </td>
    </tr>
  );
}

// the panel needs the whole project, a row only knows its id
interface TaskPanelProps {
  workspaceId: string;
  projectId: string;
  taskId: string;
  onOpenTask: (taskId: string) => void;
  onClose: () => void;
}

function TaskPanel({ workspaceId, projectId, ...panel }: TaskPanelProps) {
  const { data: project } = useProject(workspaceId, projectId);
  return project ? <TaskDetailPanel project={project} {...panel} /> : null;
}

// my work across every project of the workspace
export function MyTasksPage() {
  const { workspaceId } = useCurrentWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();

  const current = VIEWS.find((v) => v.value === searchParams.get("view")) ?? VIEWS[0];
  const view = current.value;
  const openTaskId = searchParams.get("task");
  const openProjectId = searchParams.get("project");

  const { data: tasks, isPending, isError, refetch } = useMyTasks(workspaceId, view);
  // done work is history, due dates no longer matter there
  const groups = view === "done" ? [{ title: "", tasks: tasks ?? [] }] : groupByDue(tasks ?? []);

  return (
    <>
      <PageHeader title="My tasks" count={tasks?.length} />

      <div className="flex h-10 items-center gap-1 border-b border-hairline px-6">
        {VIEWS.map((v) => (
          <button
            key={v.value}
            type="button"
            aria-pressed={view === v.value}
            onClick={() => setSearchParams({ view: v.value })}
            className={cn(
              "h-7 rounded-md px-2.5 text-sm outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
              view === v.value
                ? "bg-surface-2 font-medium text-ink"
                : "text-ink-muted hover:bg-surface-2 hover:text-ink"
            )}
          >
            {v.label}
          </button>
        ))}
      </div>

      {isError ? (
        <StatePanel
          title="Couldn't load your tasks"
          description="Check your connection and try again."
          action={
            <Button className="mt-4" variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      ) : !isPending && tasks.length === 0 ? (
        <StatePanel title={current.emptyTitle} description={current.emptyText} />
      ) : (
        <div className="relative overflow-x-auto px-3 pb-6">
          <table className="w-full min-w-[48rem] table-fixed text-sm">
            <thead>
              <tr className="h-8 border-b border-hairline text-left text-xs text-ink-muted">
                <th className="w-28 px-3 font-medium">Number</th>
                <th className="px-3 font-medium">Title</th>
                <th className="w-44 px-3 font-medium">Project</th>
                <th className="w-36 px-3 font-medium">Status</th>
                <th className="w-28 px-3 font-medium">Priority</th>
                <th className="w-32 px-3 font-medium">Due date</th>
              </tr>
            </thead>
            {isPending ? (
              <tbody>
                {Array.from({ length: 6 }, (_, i) => (
                  <tr key={i} className="h-10 border-b border-hairline">
                    <td className="px-3"><Skeleton className="h-3 w-14" /></td>
                    <td className="px-3"><Skeleton className="h-3 w-3/5" /></td>
                    <td className="px-3"><Skeleton className="h-3 w-28" /></td>
                    <td className="px-3"><Skeleton className="h-3 w-20" /></td>
                    <td className="px-3"><Skeleton className="h-3 w-14" /></td>
                    <td className="px-3"><Skeleton className="h-3 w-12" /></td>
                  </tr>
                ))}
              </tbody>
            ) : (
              groups.map((group) => (
                <tbody key={group.title}>
                  {group.title && (
                    <tr className="border-b border-hairline">
                      <th colSpan={6} scope="rowgroup" className="px-3 pt-6 pb-2 text-left font-medium text-ink">
                        {group.title}
                        <span className="ml-2 text-xs font-normal tabular-nums text-ink-subtle">
                          {group.tasks.length}
                        </span>
                      </th>
                    </tr>
                  )}
                  {group.tasks.map((task) => (
                    <TaskRow
                      key={task.taskId}
                      task={task}
                      onOpen={() =>
                        setSearchParams({ view, project: task.project.projectId, task: task.taskId })
                      }
                    />
                  ))}
                </tbody>
              ))
            )}
          </table>
        </div>
      )}

      {openTaskId && openProjectId && (
        <TaskPanel
          workspaceId={workspaceId}
          projectId={openProjectId}
          taskId={openTaskId}
          onOpenTask={(taskId) => setSearchParams({ view, project: openProjectId, task: taskId })}
          onClose={() => setSearchParams({ view })}
        />
      )}
    </>
  );
}
