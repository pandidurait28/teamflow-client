import { useState } from "react";
import { toast } from "sonner";
import { SelectField } from "@/components/fields/selectfield";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ProjectDetail } from "@/features/project/types";
import { useCompleteSprint } from "@/features/sprint/hooks";
import type { Sprint } from "@/features/sprint/types";
import { plural, type SprintStats } from "@/features/sprint/utils";
import { toastError } from "@/lib/toast-error";

interface CompleteSprintProps {
  project: ProjectDetail;
  sprint: Sprint;
  stats: SprintStats;
  // where unfinished tickets can go
  planned: Sprint[];
  onClose: () => void;
}

function CompleteSprintForm({ project, sprint, stats, planned, onClose }: CompleteSprintProps) {
  const [moveTo, setMoveTo] = useState(planned[0]?.sprintId ?? "");
  const mutation = useCompleteSprint(project.workspaceId, project.projectId);

  const unfinished = stats.count - stats.doneCount;
  const target = planned.find((s) => s.sprintId === moveTo)?.name ?? "the backlog";

  const complete = () =>
    mutation.mutate(
      { sprintId: sprint.sprintId, moveToSprintId: moveTo || null },
      {
        onSuccess: () => {
          onClose();
          toast.success(`Completed ${sprint.name}`, {
            description: unfinished > 0 ? `Moved ${plural(unfinished, "ticket")} to ${target}.` : undefined,
          });
        },
        onError: toastError("Couldn't complete the sprint"),
      }
    );

  return (
    <div className="mt-6 flex flex-col gap-4">
      <dl className="grid grid-cols-2 divide-x divide-hairline rounded-lg border border-hairline">
        {[
          { label: "Tickets done", done: stats.doneCount, total: stats.count },
          { label: "Points done", done: stats.donePoints, total: stats.points },
        ].map(({ label, done, total }) => (
          <div key={label} className="flex flex-col gap-1 px-4 py-3">
            <dt className="text-xs text-ink-muted">{label}</dt>
            <dd className="text-xl font-medium tabular-nums text-ink">
              {done}
              <span className="text-sm font-normal text-ink-subtle"> of {total}</span>
            </dd>
          </div>
        ))}
      </dl>

      {unfinished > 0 && (
        <SelectField
          label={`Move ${plural(unfinished, "unfinished ticket")} to`}
          value={moveTo}
          onChange={(e) => setMoveTo(e.target.value)}
        >
          {planned.map((s) => (
            <option key={s.sprintId} value={s.sprintId}>
              {s.name}
            </option>
          ))}
          <option value="">Backlog</option>
        </SelectField>
      )}

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" loading={mutation.isPending} onClick={complete}>
          Complete sprint
        </Button>
      </div>
    </div>
  );
}

// show the result and decide what happens with unfinished tickets
export function CompleteSprintDialog({ open, ...form }: CompleteSprintProps & { open: boolean }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && form.onClose()}>
      <DialogContent className="max-w-md">
        <DialogTitle>Complete {form.sprint.name}</DialogTitle>
        <DialogDescription>Finished tickets stay in the sprint. This can't be undone.</DialogDescription>
        <CompleteSprintForm {...form} />
      </DialogContent>
    </Dialog>
  );
}
