import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CompleteSprintDialog } from "./complete-sprint-dialog";
import { SprintDialog } from "./sprint-dialog";
import type { ProjectDetail } from "@/features/project/types";
import { useDeleteSprint } from "@/features/sprint/hooks";
import type { Sprint } from "@/features/sprint/types";
import { plural, type SprintStats } from "@/features/sprint/utils";
import { toastError } from "@/lib/toast-error";

interface SprintActionsProps {
  project: ProjectDetail;
  sprint: Sprint;
  stats: SprintStats;
  // every open sprint, active first
  sprints: Sprint[];
}

// start or complete a sprint, edit and delete are in the menu
export function SprintActions({ project, sprint, stats, sprints }: SprintActionsProps) {
  const [dialog, setDialog] = useState<"edit" | "start" | "complete" | "delete" | null>(null);
  const deleteMutation = useDeleteSprint(project.workspaceId, project.projectId);
  const close = () => setDialog(null);

  const active = sprints.find((s) => s.status === "ACTIVE");
  const planned = sprints.filter((s) => s.status === "PLANNED");
  const isActive = sprint.status === "ACTIVE";
  const blocked = active
    ? `Complete ${active.name} first`
    : stats.count === 0
      ? "Add a ticket first"
      : undefined;

  const remove = () =>
    deleteMutation.mutate(sprint.sprintId, {
      onSuccess: () => toast.success(`Deleted ${sprint.name}`),
      onError: toastError("Couldn't delete the sprint"),
    });

  return (
    <>
      {isActive ? (
        <Button size="sm" variant="outline" onClick={() => setDialog("complete")}>
          Complete sprint
        </Button>
      ) : (
        // the title sits on a wrapper, disabled buttons show none
        <span title={blocked}>
          <Button
            size="sm"
            // the next step of the whole page, so only this one is primary
            variant={!blocked && planned[0]?.sprintId === sprint.sprintId ? "default" : "outline"}
            disabled={!!blocked}
            onClick={() => setDialog("start")}
          >
            Start sprint
          </Button>
        </span>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={`${sprint.name} actions`}>
            <MoreHorizontal className="size-4 text-ink-muted" strokeWidth={1.5} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setDialog("edit")}>
            <Pencil strokeWidth={1.5} />
            Edit sprint
          </DropdownMenuItem>
          {!isActive && (
            <DropdownMenuItem
              // nothing is lost with an empty sprint, so no question
              onSelect={() => (stats.count > 0 ? setDialog("delete") : remove())}
            >
              <Trash2 strokeWidth={1.5} />
              Delete sprint
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <SprintDialog
        open={dialog === "edit" || dialog === "start"}
        mode={dialog === "start" ? "start" : "edit"}
        project={project}
        sprint={sprint}
        stats={stats}
        onClose={close}
      />
      <CompleteSprintDialog
        open={dialog === "complete"}
        project={project}
        sprint={sprint}
        stats={stats}
        planned={planned}
        onClose={close}
      />
      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={(open) => !open && close()}
        title={`Delete ${sprint.name}?`}
        description={`Its ${plural(stats.count, "ticket")} will go back to the backlog.`}
        confirmLabel="Delete sprint"
        loading={deleteMutation.isPending}
        onConfirm={remove}
      />
    </>
  );
}
