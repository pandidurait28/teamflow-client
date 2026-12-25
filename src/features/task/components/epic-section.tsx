import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EpicProgressBar } from "./epic-progress";
import { StatusCell } from "./task-cells";
import { TicketKey } from "./ticket-type";
import type { ProjectDetail } from "@/features/project/types";
import { P } from "@/features/rbac/permissions";
import { useCan } from "@/features/rbac/useCan";
import { useCreateTicket } from "@/features/task/create-ticket-context";
import { useTasks } from "@/features/task/hooks";
import { doneColumnId, epicProgress } from "@/features/task/utils";

interface EpicSectionProps {
  project: ProjectDetail;
  epicId: string;
  onOpenTask: (taskId: string) => void;
}

// tickets that belong to an epic
export function EpicSection({ project, epicId, onOpenTask }: EpicSectionProps) {
  const { data: tasks, isPending } = useTasks(project.workspaceId, project.projectId);
  const can = useCan();
  const createTicket = useCreateTicket();

  const columns = project.board?.columns ?? [];
  const tickets = (tasks ?? []).filter((t) => t.epic?.taskId === epicId);
  const progress = epicProgress(tasks ?? [], doneColumnId(columns)).get(epicId);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex h-7 items-center justify-between">
        <h3 className="text-sm font-medium text-ink">Tickets in this epic</h3>
        {can(P.taskCreate) && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="-mr-2.5 text-ink-muted"
            onClick={() => createTicket({ projectId: project.projectId, epicId })}
          >
            <Plus strokeWidth={1.5} />
            Add ticket
          </Button>
        )}
      </div>

      {isPending ? null : tickets.length === 0 ? (
        <p className="text-xs text-ink-muted">
          Add tickets here, or open an existing one and choose this epic.
        </p>
      ) : (
        <>
          {progress && <EpicProgressBar progress={progress} />}
          <ul className="divide-y divide-hairline border-y border-hairline">
            {tickets.map((ticket) => {
              const column = columns.find((c) => c.columnId === ticket.columnId);
              return (
                <li key={ticket.taskId}>
                  <button
                    type="button"
                    onClick={() => onOpenTask(ticket.taskId)}
                    className="-mx-2 flex h-10 w-[calc(100%+1rem)] items-center gap-3 rounded-md px-2 text-left text-sm outline-none transition-colors duration-150 hover:bg-surface-2 focus-visible:bg-surface-2"
                  >
                    <TicketKey type={ticket.type} ticketKey={ticket.key} className="w-20" />
                    <span className="min-w-0 flex-1 truncate font-medium text-ink">{ticket.title}</span>
                    <span className="max-w-32 shrink-0">
                      <StatusCell name={column?.name ?? "Unknown"} color={column?.color ?? null} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
