import { useState } from "react";
import { Link2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { DateField } from "@/components/fields/datefield";
import { SelectField } from "@/components/fields/selectfield";
import { TextareaField } from "@/components/fields/textareafield";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { InlineText } from "@/components/ui/inline-text";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { EpicSection } from "./epic-section";
import { LabelPicker } from "./label-picker";
import { TaskHistory } from "./task-history";
import { TicketKey } from "./ticket-type";
import { AttachmentSection } from "@/features/attachment/components/attachment-section";
import { ChecklistSection } from "@/features/checklist/components/checklist-section";
import { CommentSection } from "@/features/comment/components/comment-section";
import { useComments } from "@/features/comment/hooks";
import { useDeleteTask, useMoveTask, useTask, useTasks, useUpdateTask } from "@/features/task/hooks";
import type { UpdateTaskInput } from "@/features/task/taskApi";
import { useSprints } from "@/features/sprint/hooks";
import { openSprints } from "@/features/sprint/utils";
import type { TaskDetail, TaskPriority, TaskType } from "@/features/task/types";
import { fullName, pointOptions, PRIORITY_OPTIONS, TYPE_OPTIONS } from "@/features/task/utils";
import { useLabels, useProjectMembers } from "@/features/project/hooks";
import type { ProjectDetail } from "@/features/project/types";
import { P } from "@/features/rbac/permissions";
import { useCan } from "@/features/rbac/useCan";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { useAppSelector } from "@/app/hooks";
import { formatDate } from "@/lib/format";
import { leaveFieldFirst } from "@/lib/leave-field-first";
import { toastError } from "@/lib/toast-error";

interface TaskDetailPanelProps {
  project: ProjectDetail;
  // null = closed
  taskId: string | null;
  // switch the panel to another ticket of this project
  onOpenTask: (taskId: string) => void;
  onClose: () => void;
}

function PropertyRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-9 items-center gap-3">
      <span className="w-20 shrink-0 text-xs text-ink-muted">{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

type ActivityTab = "comments" | "history";

const ACTIVITY_TABS: { value: ActivityTab; label: string }[] = [
  { value: "comments", label: "Comments" },
  { value: "history", label: "History" },
];

// discussion and change history share the space under the task
function ActivitySection({ project, task }: { project: ProjectDetail; task: TaskDetail }) {
  const [tab, setTab] = useState<ActivityTab>("comments");
  const { workspaceId, projectId } = project;
  const taskRef = { workspaceId, projectId, taskId: task.taskId };
  const { data: members } = useProjectMembers(workspaceId, projectId);
  const { data: comments } = useComments(taskRef);
  const commentCount = comments?.filter((c) => !c.isDeleted).length ?? task.commentCount;

  return (
    <section aria-label="Activity" className="flex flex-col gap-4 border-t border-hairline pt-6">
      <div className="flex items-center gap-1">
        {ACTIVITY_TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
            className={cn(
              "h-7 rounded-md px-2.5 text-sm outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
              tab === value ? "bg-surface-2 font-medium text-ink" : "text-ink-muted hover:bg-surface-2 hover:text-ink"
            )}
          >
            {label}
            {value === "comments" && commentCount > 0 && (
              <span className="ml-1.5 text-xs font-normal tabular-nums text-ink-subtle">{commentCount}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "comments" ? (
        <CommentSection taskRef={taskRef} members={members ?? []} />
      ) : (
        <TaskHistory taskRef={taskRef} task={task} />
      )}
    </section>
  );
}

interface TaskFormProps {
  project: ProjectDetail;
  task: TaskDetail;
  onOpenTask: (taskId: string) => void;
}

function TaskForm({ project, task, onOpenTask }: TaskFormProps) {
  const { workspaceId, projectId } = project;
  const taskRef = { workspaceId, projectId, taskId: task.taskId };
  const can = useCan();
  const canEdit = can(P.taskUpdate);

  const { data: members } = useProjectMembers(workspaceId, projectId);
  const { data: labels } = useLabels(workspaceId, projectId);
  const { data: tasks } = useTasks(workspaceId, projectId);
  const { data: sprints } = useSprints(workspaceId, projectId);

  const updateMutation = useUpdateTask(workspaceId, projectId, task.taskId);
  const moveMutation = useMoveTask(workspaceId, projectId);

  const columns = project.board?.columns ?? [];
  // the current epic is listed even before the project tasks are loaded
  const epics = (tasks ?? []).filter((t) => t.type === "EPIC");
  const epicOptions =
    task.epic && !epics.some((e) => e.taskId === task.epic?.taskId) ? [task.epic, ...epics] : epics;

  const open = openSprints(sprints ?? []);
  // a finished ticket keeps showing its completed sprint
  const sprintOptions =
    task.sprint && !open.some((s) => s.sprintId === task.sprint?.sprintId) ? [task.sprint, ...open] : open;

  const save = (input: UpdateTaskInput) =>
    updateMutation.mutate(input, { onError: toastError("Couldn't save the change") });

  // move to the end of another column
  const changeColumn = (columnId: string) => {
    const position = (tasks ?? []).filter((t) => t.columnId === columnId).length;
    moveMutation.mutate(
      { taskId: task.taskId, columnId, position },
      { onError: toastError("Couldn't move the task") }
    );
  };

  return (
    <div className="relative flex flex-1 flex-col gap-8 overflow-y-auto p-6">
      <div className="flex flex-col gap-4">
        <InlineText
          label="Task title"
          value={task.title}
          maxLength={200}
          disabled={!canEdit}
          className="-mx-2 w-auto min-w-full text-xl font-medium text-ink"
          onSave={(title) => save({ title })}
        />

        <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
          <PropertyRow label="Type">
            <SelectField
              aria-label="Type"
              className="h-8"
              value={task.type}
              disabled={!canEdit}
              onChange={(e) => save({ type: e.target.value as TaskType })}
            >
              {TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectField>
          </PropertyRow>

          <PropertyRow label="Status">
            <SelectField
              aria-label="Status"
              className="h-8"
              value={task.columnId}
              disabled={!can(P.taskMove)}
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
              value={task.priority}
              disabled={!canEdit}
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
              value={task.assignee?.userId ?? ""}
              disabled={!canEdit}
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
              placeholder="No due date"
              value={task.dueDate?.slice(0, 10) ?? ""}
              disabled={!canEdit}
              onChange={(value) => save({ dueDate: value || null })}
            />
          </PropertyRow>

          {task.type !== "EPIC" && (
            <PropertyRow label="Epic">
              <SelectField
                aria-label="Epic"
                className="h-8"
                value={task.epic?.taskId ?? ""}
                disabled={!canEdit}
                onChange={(e) => save({ epicId: e.target.value || null })}
              >
                <option value="">No epic</option>
                {epicOptions.map((epic) => (
                  <option key={epic.taskId} value={epic.taskId}>
                    {epic.key} {epic.title}
                  </option>
                ))}
              </SelectField>
            </PropertyRow>
          )}

          {task.type !== "EPIC" && (
            <>
              <PropertyRow label="Sprint">
                <SelectField
                  aria-label="Sprint"
                  className="h-8"
                  value={task.sprint?.sprintId ?? ""}
                  disabled={!canEdit}
                  onChange={(e) => save({ sprintId: e.target.value || null })}
                >
                  <option value="">Backlog</option>
                  {sprintOptions.map((sprint) => (
                    <option key={sprint.sprintId} value={sprint.sprintId}>
                      {sprint.name}
                    </option>
                  ))}
                </SelectField>
              </PropertyRow>

              <PropertyRow label="Points">
                <SelectField
                  aria-label="Story points"
                  className="h-8"
                  value={task.storyPoints ?? ""}
                  disabled={!canEdit}
                  onChange={(e) => save({ storyPoints: e.target.value === "" ? null : Number(e.target.value) })}
                >
                  <option value="">No estimate</option>
                  {pointOptions(task.storyPoints).map((points) => (
                    <option key={points} value={points}>
                      {points}
                    </option>
                  ))}
                </SelectField>
              </PropertyRow>
            </>
          )}
        </div>

        <PropertyRow label="Labels">
          <LabelPicker
            labels={labels ?? []}
            selectedIds={task.labels.map((l) => l.labelId)}
            disabled={!canEdit}
            onChange={(labelIds) => save({ labelIds })}
          />
        </PropertyRow>
      </div>

      <TextareaField
        key={task.description ?? ""}
        label="Description"
        rows={4}
        placeholder={canEdit ? "Add more detail" : "No description"}
        className="field-sizing-content min-h-24"
        defaultValue={task.description ?? ""}
        disabled={!canEdit}
        onBlur={(e) => {
          const value = e.target.value.trim();
          if (value !== (task.description ?? "")) save({ description: value || null });
        }}
      />

      {task.type === "EPIC" && <EpicSection project={project} epicId={task.taskId} onOpenTask={onOpenTask} />}
      <ChecklistSection taskRef={taskRef} canEdit={canEdit} />
      <AttachmentSection taskRef={taskRef} canEdit={canEdit} />
      <ActivitySection project={project} task={task} />

      <p className="text-xs text-ink-subtle">
        Created by {fullName(task.createdBy)} on {formatDate(task.createdAt)}
      </p>
    </div>
  );
}

// copy link and delete, next to the close button
function TaskActions({ project, task, onClose }: { project: ProjectDetail; task: TaskDetail; onClose: () => void }) {
  const { workspaceId, projectId } = project;
  const { slug } = useCurrentWorkspace();
  const currentUserId = useAppSelector((state) => state.auth.user?.userId);
  const can = useCan();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deleteMutation = useDeleteTask(workspaceId, projectId);

  // same rule as the server
  const canDelete =
    can(P.taskDelete) && (can(P.taskDeleteAny) || task.createdBy.userId === currentUserId);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/w/${slug}/projects/${projectId}/board?task=${task.taskId}`
      );
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link", { description: "Copy it from the address bar instead." });
    }
  };

  const confirmDelete = () => {
    deleteMutation.mutate(task.taskId, {
      onSuccess: () => {
        setDeleteOpen(false);
        onClose();
        toast.success(`Deleted ${task.title}`);
      },
      onError: toastError("Couldn't delete the task"),
    });
  };

  return (
    // leaves room for the close button of the sheet
    <div className="mr-7 ml-auto flex items-center gap-1">
      <Button type="button" size="icon-sm" variant="ghost" aria-label="Copy link" title="Copy link" onClick={copyLink}>
        <Link2 className="size-4 text-ink-muted" strokeWidth={1.5} />
      </Button>
      {canDelete && (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Delete task"
          title="Delete task"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="size-4 text-ink-muted" strokeWidth={1.5} />
        </Button>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${task.title}"?`}
        description="This permanently deletes the task with its comments, checklists and attachments. This can't be undone."
        confirmLabel="Delete task"
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

// side panel opened with ?task=<id>
export function TaskDetailPanel({ project, taskId, onOpenTask, onClose }: TaskDetailPanelProps) {
  const { data: task, isPending, isError } = useTask(project.workspaceId, project.projectId, taskId);

  return (
    <Sheet open={!!taskId} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="max-w-2xl" onEscapeKeyDown={leaveFieldFirst}>
        <header className="flex h-14 shrink-0 items-center border-b border-hairline px-6">
          <SheetTitle className="flex min-w-0 items-center gap-3">
            <span className="truncate">{project.name}</span>
            {task && !isError && <TicketKey type={task.type} ticketKey={task.key} className="text-sm text-ink" />}
          </SheetTitle>
          <SheetDescription>Task details, checklists, attachments and comments.</SheetDescription>
          {task && !isError && <TaskActions project={project} task={task} onClose={onClose} />}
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
          <TaskForm key={task.taskId} project={project} task={task} onOpenTask={onOpenTask} />
        )}
      </SheetContent>
    </Sheet>
  );
}