import { Link } from "react-router";
import { cn } from "@/lib/utils";
import type { TaskListItem } from "@/features/overview/types";
import { groupByDue } from "@/features/overview/utils";
import { plural } from "@/features/sprint/utils";
import { PriorityBadge } from "@/features/task/components/priority-badge";
import { StatusCell } from "@/features/task/components/task-cells";
import { TicketKey } from "@/features/task/components/ticket-type";
import { daysUntil, formatDueDate } from "@/lib/format";

// "32 days late", "Today", "Tomorrow", then the date
function DueText({ dueDate }: { dueDate: string }) {
  const days = daysUntil(dueDate);
  const text =
    days < 0 ? `${plural(-days, "day")} late` : days === 0 ? "Today" : days === 1 ? "Tomorrow" : formatDueDate(dueDate);
  return (
    <span
      title={formatDueDate(dueDate)}
      className={cn("tabular-nums", days < 0 ? "text-danger" : days === 0 ? "text-warning" : "text-ink-muted")}
    >
      {text}
    </span>
  );
}

// my open tasks, the most urgent first
export function MyWork({ tasks, base }: { tasks: TaskListItem[]; base: string }) {
  return (
    <div className="pb-2">
      {groupByDue(tasks).map((group) => (
        <section key={group.title}>
          <h3 className="px-4 pt-4 pb-1 text-xs font-medium text-ink-muted">{group.title}</h3>
          <ul className="px-2">
            {group.tasks.map((task) => (
              <li key={task.taskId}>
                <Link
                  to={`${base}/projects/${task.project.projectId}/board?task=${task.taskId}`}
                  className="flex items-center gap-4 rounded-md px-2 py-2 outline-none transition-colors duration-150 hover:bg-surface-2 focus-visible:bg-surface-2"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{task.title}</span>
                    <span className="mt-1 flex min-w-0 items-center gap-2 text-xs text-ink-muted">
                      <TicketKey type={task.type} ticketKey={task.key} />
                      <span className="truncate">{task.project.name}</span>
                    </span>
                  </span>
                  {(task.priority === "HIGH" || task.priority === "URGENT") && (
                    <PriorityBadge priority={task.priority} />
                  )}
                  <span className="hidden w-28 shrink-0 text-xs sm:block">
                    <StatusCell name={task.column.name} color={task.column.color} />
                  </span>
                  {/* the heading already says it when there is no date */}
                  <span className="w-20 shrink-0 text-right text-xs">
                    {task.dueDate && <DueText dueDate={task.dueDate} />}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
