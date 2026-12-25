import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/layout/avatar";
import type { ProjectProgress } from "@/features/overview/types";
import { plural, timeLeft } from "@/features/sprint/utils";
import { fullName } from "@/features/task/utils";

// every ticket of the project as one bar, a piece per board column
function StatusBar({ columns, total }: Pick<ProjectProgress, "columns" | "total">) {
  const filled = columns.filter((c) => c.taskCount > 0);
  if (total === 0) {
    return <p className="text-xs text-ink-muted">No tasks yet. Open the board to add the first one.</p>;
  }
  return (
    <div>
      <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-full">
        {filled.map((column) => (
          <span
            key={column.columnId}
            className="min-w-1.5 bg-surface-4"
            style={{ flexGrow: column.taskCount, flexBasis: 0, backgroundColor: column.color ?? undefined }}
          />
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
        {filled.map((column) => (
          <li key={column.columnId} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-surface-4"
              style={column.color ? { backgroundColor: column.color } : undefined}
            />
            {column.name}
            <span className="font-medium tabular-nums text-ink">{column.taskCount}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SprintLine({ sprint }: { sprint: ProjectProgress["sprint"] }) {
  if (!sprint) return <span className="truncate text-ink-subtle">No active sprint</span>;
  const left = sprint.endDate ? timeLeft(sprint.endDate) : null;
  return (
    <span className="flex min-w-0 items-center gap-2 text-ink-muted">
      <span className="truncate font-medium text-ink">{sprint.name}</span>
      {/* without estimates the tickets are counted instead */}
      <span className="shrink-0 tabular-nums">
        {sprint.points > 0
          ? `${sprint.donePoints} of ${plural(sprint.points, "point")}`
          : `${sprint.doneCount} of ${plural(sprint.count, "ticket")}`}
      </span>
      {left && <span className={cn("shrink-0", left.isOver && "text-danger")}>{left.text}</span>}
    </span>
  );
}

function Members({ members, memberCount }: Pick<ProjectProgress, "members" | "memberCount">) {
  const more = memberCount - members.length;
  return (
    <span title={members.map(fullName).join(", ")} className="flex shrink-0 items-center">
      <span className="sr-only">{plural(memberCount, "member")}</span>
      <span aria-hidden="true" className="flex gap-1">
        {members.map((member) => (
          <Avatar key={member.userId} name={fullName(member)} src={member.avatarUrl} />
        ))}
      </span>
      {more > 0 && (
        <span aria-hidden="true" className="ml-1.5 text-xs tabular-nums text-ink-subtle">
          +{more}
        </span>
      )}
    </span>
  );
}

// where a project stands: status of its tickets, active sprint and people
export function ProjectCard({ project, base }: { project: ProjectProgress; base: string }) {
  const { total, done, overdue } = project;

  return (
    <Link
      to={`${base}/projects/${project.projectId}/board`}
      className="flex h-full flex-col gap-4 rounded-lg border border-hairline bg-surface-1 p-4 outline-none transition-colors duration-150 hover:border-hairline-strong focus-visible:border-hairline-strong focus-visible:ring-2 focus-visible:ring-primary-focus/50"
    >
      <span className="flex items-start justify-between gap-4">
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-ink">{project.name}</span>
          <span className="mt-0.5 block text-xs text-ink-subtle">{project.key}</span>
        </span>
        <span className="shrink-0 text-right text-xs tabular-nums text-ink-muted">
          {total > 0 && `${done} of ${total} done`}
          {overdue > 0 && <span className="mt-0.5 block text-danger">{overdue} overdue</span>}
        </span>
      </span>

      <StatusBar columns={project.columns} total={total} />

      <span className="mt-auto flex min-h-6 items-center justify-between gap-4 border-t border-hairline pt-3 text-xs">
        <SprintLine sprint={project.sprint} />
        <Members members={project.members} memberCount={project.memberCount} />
      </span>
    </Link>
  );
}
