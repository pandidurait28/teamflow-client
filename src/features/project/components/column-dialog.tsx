import { useState } from "react";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ColorPicker } from "./color-picker";
import { useCreateColumn, useUpdateColumn } from "@/features/project/hooks";
import type { BoardColumn, ProjectDetail } from "@/features/project/types";
import { LABEL_COLORS } from "@/features/project/utils";
import { toastError } from "@/lib/toast-error";

const COLUMN_COLORS = ["#9ca3af", ...LABEL_COLORS];

interface ColumnFormProps {
  project: ProjectDetail;
  // undefined = add a new one
  column?: BoardColumn;
  onClose: () => void;
}

function ColumnForm({ project, column, onClose }: ColumnFormProps) {
  const [name, setName] = useState(column?.name ?? "");
  const [color, setColor] = useState(column?.color ?? COLUMN_COLORS[0]);
  const [error, setError] = useState<string | undefined>();

  const createMutation = useCreateColumn(project.workspaceId, project.projectId);
  const updateMutation = useUpdateColumn(project.workspaceId, project.projectId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = name.trim();
    if (!value) return setError("Column name is required");
    setError(undefined);

    if (column) {
      updateMutation.mutate(
        { columnId: column.columnId, name: value, color },
        { onSuccess: onClose, onError: toastError("Couldn't update the column") }
      );
    } else {
      createMutation.mutate(
        { name: value, color },
        { onSuccess: onClose, onError: toastError("Couldn't add the column") }
      );
    }
  };

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-4" noValidate>
      <TextField
        label="Name"
        required
        autoFocus
        autoComplete="off"
        placeholder="In review"
        maxLength={50}
        value={name}
        error={error}
        onChange={(e) => setName(e.target.value)}
      />
      <ColorPicker label="Column color" colors={COLUMN_COLORS} value={color} onChange={setColor} />
      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={createMutation.isPending || updateMutation.isPending}>
          {column ? "Save changes" : "Add column"}
        </Button>
      </div>
    </form>
  );
}

interface ColumnDialogProps extends Omit<ColumnFormProps, "onClose"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// add or edit a board column
export function ColumnDialog({ open, onOpenChange, project, column }: ColumnDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{column ? "Edit column" : "Add column"}</DialogTitle>
        <DialogDescription>
          Tasks in the last column of the board count as done.
        </DialogDescription>
        <ColumnForm project={project} column={column} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
