import { useState } from "react";
import { ArrowLeft, ArrowRight, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ColumnDialog } from "./column-dialog";
import { useDeleteColumn, useReorderColumns } from "@/features/project/hooks";
import type { BoardColumn, ProjectDetail } from "@/features/project/types";
import { toastError } from "@/lib/toast-error";

interface ColumnMenuProps {
  project: ProjectDetail;
  column: BoardColumn;
  // every task in the column, also the ones a filter hides
  taskCount: number;
}

// edit, move and delete a board column
export function ColumnMenu({ project, column, taskCount }: ColumnMenuProps) {
  const [editOpen, setEditOpen] = useState(false);
  const reorderMutation = useReorderColumns(project.workspaceId, project.projectId);
  const deleteMutation = useDeleteColumn(project.workspaceId, project.projectId);

  const ids = (project.board?.columns ?? []).map((c) => c.columnId);
  const index = ids.indexOf(column.columnId);

  const move = (to: number) => {
    const next = ids.filter((id) => id !== column.columnId);
    next.splice(to, 0, column.columnId);
    reorderMutation.mutate(next, { onError: toastError("Couldn't move the column") });
  };

  const remove = () =>
    deleteMutation.mutate(column.columnId, {
      onSuccess: () => toast.success(`Deleted column ${column.name}`),
      onError: toastError("Couldn't delete the column"),
    });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={`${column.name} column actions`}>
            <MoreHorizontal className="size-4 text-ink-muted" strokeWidth={1.5} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setEditOpen(true)}>
            <Pencil strokeWidth={1.5} />
            Edit column
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={index <= 0 || reorderMutation.isPending}
            onSelect={() => move(index - 1)}
          >
            <ArrowLeft strokeWidth={1.5} />
            Move left
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={index === ids.length - 1 || reorderMutation.isPending}
            onSelect={() => move(index + 1)}
          >
            <ArrowRight strokeWidth={1.5} />
            Move right
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={taskCount > 0 || ids.length <= 1 || deleteMutation.isPending}
            onSelect={remove}
            className="h-auto min-h-8 py-1.5"
          >
            <Trash2 strokeWidth={1.5} />
            <span className="flex flex-col">
              Delete column
              {taskCount > 0 && <span className="text-xs text-ink-muted">Move its tasks first</span>}
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ColumnDialog open={editOpen} onOpenChange={setEditOpen} project={project} column={column} />
    </>
  );
}
