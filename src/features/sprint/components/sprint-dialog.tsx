import { useState } from "react";
import { toast } from "sonner";
import { DateField } from "@/components/fields/datefield";
import { TextareaField } from "@/components/fields/textareafield";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { ProjectDetail } from "@/features/project/types";
import { useStartSprint, useUpdateSprint } from "@/features/sprint/hooks";
import type { Sprint } from "@/features/sprint/types";
import { addDays, plural, type SprintStats } from "@/features/sprint/utils";
import { toDateValue } from "@/lib/date-value";
import { toastError } from "@/lib/toast-error";

const DEFAULT_DAYS = 14;

interface SprintFormProps {
  project: ProjectDetail;
  sprint: Sprint;
  mode: "edit" | "start";
  onClose: () => void;
}

function SprintForm({ project, sprint, mode, onClose }: SprintFormProps) {
  const isStart = mode === "start";
  const datesRequired = isStart || sprint.status === "ACTIVE";

  const [name, setName] = useState(sprint.name);
  const [goal, setGoal] = useState(sprint.goal ?? "");
  // starting suggests two weeks from today
  const [startDate, setStartDate] = useState(
    () => sprint.startDate?.slice(0, 10) ?? (isStart ? toDateValue(new Date()) : "")
  );
  const [endDate, setEndDate] = useState(
    () => sprint.endDate?.slice(0, 10) ?? (isStart ? toDateValue(addDays(new Date(), DEFAULT_DAYS)) : "")
  );
  const [errors, setErrors] = useState<{ name?: string; startDate?: string; endDate?: string }>({});

  const startMutation = useStartSprint(project.workspaceId, project.projectId);
  const updateMutation = useUpdateSprint(project.workspaceId, project.projectId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      name: name.trim() ? undefined : "Sprint name is required",
      startDate: datesRequired && !startDate ? "Pick a start date" : undefined,
      endDate:
        datesRequired && !endDate
          ? "Pick an end date"
          : startDate && endDate && endDate <= startDate
            ? "Must be after the start date"
            : undefined,
    };
    setErrors(next);
    if (next.name || next.startDate || next.endDate) return;

    const input = { sprintId: sprint.sprintId, name: name.trim(), goal: goal.trim() || null };
    if (isStart) {
      startMutation.mutate(
        { ...input, startDate, endDate },
        {
          onSuccess: (started) => {
            onClose();
            toast.success(`Started ${started.name}`, { description: "The board now shows this sprint." });
          },
          onError: toastError("Couldn't start the sprint"),
        }
      );
    } else {
      updateMutation.mutate(
        { ...input, startDate: startDate || null, endDate: endDate || null },
        { onSuccess: onClose, onError: toastError("Couldn't update the sprint") }
      );
    }
  };

  return (
    <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
      <TextField
        label="Name"
        required
        autoFocus
        autoComplete="off"
        maxLength={60}
        value={name}
        error={errors.name}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          label="Start date"
          required={datesRequired}
          clearable={!datesRequired}
          value={startDate}
          error={errors.startDate}
          onChange={setStartDate}
        />
        <DateField
          label="End date"
          required={datesRequired}
          clearable={!datesRequired}
          value={endDate}
          error={errors.endDate}
          onChange={setEndDate}
        />
      </div>
      <TextareaField
        label="Goal"
        rows={3}
        maxLength={300}
        placeholder="What should be true when this sprint ends?"
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
      />
      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={startMutation.isPending || updateMutation.isPending}>
          {isStart ? "Start sprint" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

interface SprintDialogProps extends SprintFormProps {
  open: boolean;
  stats: SprintStats;
}

// "4 tickets, 18 points. 1 has no estimate."
function describePlan({ count, points, unestimated }: SprintStats) {
  const plan = `${plural(count, "ticket")}, ${plural(points, "point")}.`;
  return unestimated > 0 ? `${plan} ${unestimated} without an estimate.` : plan;
}

// edit a sprint, or check its dates and goal and start it
export function SprintDialog({ open, stats, ...form }: SprintDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && form.onClose()}>
      <DialogContent className="max-w-md">
        <DialogTitle>{form.mode === "start" ? `Start ${form.sprint.name}` : "Edit sprint"}</DialogTitle>
        <DialogDescription>
          {form.mode === "start" ? describePlan(stats) : "Name, dates and goal of this sprint."}
        </DialogDescription>
        <SprintForm {...form} />
      </DialogContent>
    </Dialog>
  );
}
