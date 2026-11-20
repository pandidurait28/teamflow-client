import { useEffect, useRef, useState } from "react";
import { Link2 } from "lucide-react";
import { toast } from "sonner";
import { useAppSelector } from "@/app/hooks";
import { cn } from "@/lib/utils";
import { DateField } from "@/components/fields/datefield";
import { SelectField } from "@/components/fields/selectfield";
import { TextareaField } from "@/components/fields/textareafield";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { LabelChip } from "@/features/task/components/label-chip";
import { useDeleteTask, useMoveTask, useTask, useTasks, useUpdateTask } from "@/features/task/hooks";
import type { UpdateTaskInput } from "@/features/task/taskApi";
import type { TaskDetail, TaskPriority } from "@/features/task/types";
import { fullName, PRIORITY_OPTIONS } from "@/features/task/utils";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { useLabels, useProjectMembers } from "@/features/project/hooks";
import type { ProjectDetail } from "@/features/project/types";
import { formatDate } from "@/lib/format";
import type { ApiClientError } from "@/api/axiosInstance";

interface TaskDetailPanelProps {
  project: ProjectDetail;
  // null = closed
  taskId: string | null;
  onClose: () => void;
}

function PropertyRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-9 items-center gap-3">
      <span className="w-24 shrink-0 text-xs text-ink-muted">{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

interface TaskFormProps {
  project: ProjectDetail;
  task: TaskDetail;
  onClose: () => void;
  flushRef: React.RefObject<(() => void) | null>;
}

function TaskForm({ project, task, onClose, flushRef }: TaskFormProps) {
  const { workspaceId, projectId } = project;
  const workspace = useCurrentWorkspace();
  const myUserId = useAppSelector((state) => state.auth.user?.userId);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [result, setResult] = useState<"saved" | "error" | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const canUpdate = hasPermission(workspace, P.taskUpdate);
  const canMove = hasPermission(workspace, P.taskMove);
  const canDelete =
    hasPermission(workspace, P.taskDeleteAny) ||
    (hasPermission(workspace, P.taskDelete) && task.createdBy.userId === myUserId);

  const { data: members } = useProjectMembers(workspaceId, projectId);
  const { data: labels } = useLabels(workspaceId, projectId);
  const { data: tasks } = useTasks(workspaceId, projectId);

  const updateMutation = useUpdateTask(workspaceId, projectId, task.taskId);
  const moveMutation = useMoveTask(workspaceId, projectId);
  const deleteMutation = useDeleteTask(workspaceId, projectId);

  const columns = project.board?.columns ?? [];

  const saving = updateMutation.isPending || moveMutation.isPending;

  useEffect(() => {
    if (result !== "saved") return;
    const timer = setTimeout(() => setResult(null), 2000);
    return () => clearTimeout(timer);
  }, [result]);

  const save = (input: UpdateTaskInput) => {
    updateMutation.mutate(input, {
      onSuccess: () => setResult("saved"),
      onError: (err: ApiClientError) => {
        setResult("error");
        toast.error("Couldn't save the change", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  const commitTitle = (input: HTMLInputElement) => {
    const value = input.value.trim();
    if (!value) {
      input.value = task.title;
      return;
    }
    if (value !== task.title) save({ title: value });
  };

  const commitDescription = (field: HTMLTextAreaElement) => {
    const value = field.value.trim();
    if (value !== (task.description ?? "")) save({ description: value || null });
  };

  useEffect(() => {
    flushRef.current = () => {
      if (!canUpdate) return;
      if (titleRef.current) commitTitle(titleRef.current);
      if (descriptionRef.current) commitDescription(descriptionRef.current);
    };
    return () => {
      flushRef.current = null;
    };
  });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  // move to the end of another column
  const changeColumn = (columnId: string) => {
    const position = (tasks ?? []).filter((t) => t.columnId === columnId).length;
    moveMutation.mutate(
      { taskId: task.taskId, columnId, position },
      {
        onSuccess: () => setResult("saved"),
        onError: (err: ApiClientError) => {
          setResult("error");
          toast.error("Couldn't move the task", {
            description: err.message || "Check your connection and try again.",
          });
        },
      }
    );
  };

  const toggleLabel = (labelId: string) => {
    const current = task.labels.map((l) => l.labelId);
    save({ labelIds: current.includes(labelId) ? current.filter((id) => id !== labelId) : [...current, labelId] });
  };

  const confirmDelete = () => {
    deleteMutation.mutate(task.taskId, {
      onSuccess: () => {
        setDeleteOpen(false);
        onClose();
        toast.success(`Deleted ${task.title}`);
      },
      onError: (err: ApiClientError) =>
        toast.error("Couldn't delete the task", {
          description: err.message || "Check your connection and try again.",
        }),
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-2 flex h-7 items-center justify-end gap-2">
        <span
          aria-live="polite"
          className={cn("text-xs", result === "error" && !saving ? "text-danger" : "text-ink-subtle")}
        >
          {saving ? "Saving..." : result === "error" ? "Not saved" : result === "saved" ? "Saved" : ""}
        </span>
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Copy link to task" onClick={copyLink}>
          <Link2 className="size-4" strokeWidth={1.5} />
        </Button>
      </div>

      {!canUpdate && <p className="mb-2 text-xs text-ink-subtle">You can view this task but not edit it.</p>}

      {/* the key resets the field when the saved value changes */}
      <input
        key={task.title}
        ref={titleRef}
        aria-label="Task title"
        defaultValue={task.title}
        maxLength={200}
        readOnly={!canUpdate}
        onBlur={(e) => canUpdate && commitTitle(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        className="h-9 w-full rounded-md border border-transparent bg-transparent px-2 text-xl font-medium text-ink outline-none transition-colors duration-150 hover:border-hairline focus-visible:border-hairline-strong focus-visible:ring-2 focus-visible:ring-primary-focus/50"
      />

      <div className="mt-4 flex flex-col">
        <PropertyRow label="Status">
          <SelectField
            aria-label="Status"
            className="h-8"
            disabled={!canMove}
            value={task.columnId}
            onChange={(e) => changeColumn(e.target.value)}
          >
            {columns.map((column) => (
              <option key={column.columnId} value={column.columnId}>
                {column.name}
              </option>
            ))}
          </SelectField>
        </PropertyRow>

        <PropertyRow label="Priority">
          <SelectField
            aria-label="Priority"
            className="h-8"
            disabled={!canUpdate}
            value={task.priority}
            onChange={(e) => save({ priority: e.target.value as TaskPriority })}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </PropertyRow>

        <PropertyRow label="Assignee">
          <SelectField
            aria-label="Assignee"
            className="h-8"
            disabled={!canUpdate}
            value={task.assignee?.userId ?? ""}
            onChange={(e) => save({ assigneeId: e.target.value || null })}
          >
            <option value="">Unassigned</option>
            {(members ?? []).map((m) => (
              <option key={m.userId} value={m.userId}>
                {fullName(m)}
              </option>
            ))}
          </SelectField>
        </PropertyRow>

        <PropertyRow label="Due date">
          <DateField
            aria-label="Due date"
            className="h-8"
            disabled={!canUpdate}
            value={task.dueDate?.slice(0, 10) ?? ""}
            onChange={(next) => save({ dueDate: next || null })}
          />
        </PropertyRow>

        <PropertyRow label="Labels">
          {labels && labels.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 py-1">
              {labels.map((label) => {
                const selected = task.labels.some((l) => l.labelId === label.labelId);
                return (
                  <button
                    key={label.labelId}
                    type="button"
                    aria-pressed={selected}
                    disabled={!canUpdate}
                    onClick={() => toggleLabel(label.labelId)}
                    className={cn(
                      "rounded-sm outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                      selected ? "ring-1 ring-ink-subtle" : "opacity-60 hover:opacity-100"
                    )}
                  >
                    <LabelChip label={label} />
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="text-xs text-ink-subtle">No labels yet. Add them in project settings.</span>
          )}
        </PropertyRow>
      </div>

      <div className="mt-6">
        <TextareaField
          key={task.description ?? ""}
          ref={descriptionRef}
          label="Description"
          rows={6}
          placeholder="Add more detail"
          defaultValue={task.description ?? ""}
          readOnly={!canUpdate}
          onBlur={(e) => canUpdate && commitDescription(e.currentTarget)}
        />
      </div>

      <p className="mt-6 text-xs text-ink-subtle">
        Created by {fullName(task.createdBy)} on {formatDate(task.createdAt)}
      </p>

      {canDelete && (
        <div className="mt-6 border-t border-hairline pt-6">
          <Button type="button" variant="destructive" onClick={() => setDeleteOpen(true)}>
            Delete task
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${task.title}"?`}
        description="This permanently deletes the task. This can't be undone."
        confirmLabel="Delete task"
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

// side panel opened from the board with ?task=<id>
export function TaskDetailPanel({ project, taskId, onClose }: TaskDetailPanelProps) {
  const { data: task, isPending, isError } = useTask(project.workspaceId, project.projectId, taskId);
  const flushRef = useRef<(() => void) | null>(null);

  const handleOpenChange = (open: boolean) => {
    if (open) return;
    flushRef.current?.();
    onClose();
  };

  return (
    <Sheet open={!!taskId} onOpenChange={handleOpenChange}>
      <SheetContent>
        <header className="flex h-14 shrink-0 items-center border-b border-hairline px-6">
          <SheetTitle>Task details</SheetTitle>
          <SheetDescription>Edit the details of this task.</SheetDescription>
        </header>

        {isError ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <h3 className="text-sm font-medium text-ink">Task not found</h3>
            <p className="mt-1 max-w-xs text-xs text-ink-muted">It may have been deleted or moved to another project.</p>
            <Button className="mt-4" variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        ) : isPending || !task ? (
          <div className="flex flex-col gap-4 p-6">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ) : (
          <TaskForm key={task.taskId} project={project} task={task} onClose={onClose} flushRef={flushRef} />
        )}
      </SheetContent>
    </Sheet>
  );
}