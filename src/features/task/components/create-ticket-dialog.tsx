import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { DateField } from "@/components/fields/datefield";
import { SelectField } from "@/components/fields/selectfield";
import { TextareaField } from "@/components/fields/textareafield";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { LabelPicker } from "./label-picker";
import { useLabels, useProject, useProjectMembers, useProjects } from "@/features/project/hooks";
import type { ProjectDetail, ProjectSummary } from "@/features/project/types";
import { hasPermission, P } from "@/features/rbac/permissions";
import type { CreateTicketDefaults } from "@/features/task/create-ticket-context";
import { useCreateTask, useTasks } from "@/features/task/hooks";
import type { TaskPriority, TaskType } from "@/features/task/types";
import { fullName, pointOptions, PRIORITY_OPTIONS, TYPE_OPTIONS } from "@/features/task/utils";
import { useSprints } from "@/features/sprint/hooks";
import { openSprints } from "@/features/sprint/utils";
import type { WorkspaceMembership } from "@/features/workspace/types";
import { leaveFieldFirst } from "@/lib/leave-field-first";
import { toastError } from "@/lib/toast-error";

// survives a project change, the rest of the form belongs to one project
interface Draft {
  type: TaskType;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
  // "" = no estimate
  storyPoints: string;
}

const EMPTY_DRAFT: Draft = { type: "TASK", title: "", description: "", priority: "MEDIUM", dueDate: "", storyPoints: "" };

interface TicketFormProps {
  workspace: WorkspaceMembership;
  project: ProjectDetail;
  projectSelect: React.ReactNode;
  defaultEpicId: string;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  onClose: () => void;
}

function TicketForm({
  workspace,
  project,
  projectSelect,
  defaultEpicId,
  draft,
  onDraftChange,
  onClose,
}: TicketFormProps) {
  const { workspaceId, projectId } = project;
  const navigate = useNavigate();
  const columns = project.board?.columns ?? [];

  const [columnId, setColumnId] = useState(columns[0]?.columnId ?? "");
  const [assigneeId, setAssigneeId] = useState("");
  const [sprintId, setSprintId] = useState("");
  const [epicId, setEpicId] = useState(defaultEpicId);
  const [labelIds, setLabelIds] = useState<string[]>([]);
  const [createAnother, setCreateAnother] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const { data: members } = useProjectMembers(workspaceId, projectId);
  const { data: labels } = useLabels(workspaceId, projectId);
  const { data: tasks } = useTasks(workspaceId, projectId);
  const { data: sprints } = useSprints(workspaceId, projectId);
  const createMutation = useCreateTask(workspaceId, projectId);

  const epics = (tasks ?? []).filter((t) => t.type === "EPIC");
  const set = (change: Partial<Draft>) => onDraftChange({ ...draft, ...change });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (createMutation.isPending) return;
    const title = draft.title.trim();
    if (!title) {
      setError("Title is required");
      document.getElementById("ticket-title")?.focus();
      return;
    }
    setError(undefined);

    createMutation.mutate(
      {
        columnId,
        type: draft.type,
        title,
        description: draft.description.trim() || undefined,
        priority: draft.priority,
        dueDate: draft.dueDate || null,
        assigneeId: assigneeId || null,
        ...(draft.type !== "EPIC" && {
          epicId: epicId || null,
          sprintId: sprintId || null,
          storyPoints: draft.storyPoints ? Number(draft.storyPoints) : null,
        }),
        labelIds,
      },
      {
        onSuccess: (ticket) => {
          toast.success(`Created ${ticket.key}`, {
            description: ticket.title,
            action: {
              label: "Open",
              onClick: () => {
                onClose();
                navigate(`/w/${workspace.slug}/projects/${projectId}/board?task=${ticket.taskId}`);
              },
            },
          });
          if (!createAnother) return onClose();
          // keep the choices, the next ticket is usually similar
          set({ title: "", description: "" });
          document.getElementById("ticket-title")?.focus();
        },
        onError: toastError("Couldn't create the ticket"),
      }
    );
  };

  return (
    <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {projectSelect}
        <SelectField label="Type" value={draft.type} onChange={(e) => set({ type: e.target.value as TaskType })}>
          {TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      <TextField
        id="ticket-title"
        label="Title"
        required
        autoFocus
        autoComplete="off"
        placeholder="What needs to be done?"
        maxLength={200}
        value={draft.title}
        error={error}
        onChange={(e) => set({ title: e.target.value })}
      />
      <TextareaField
        label="Description"
        rows={4}
        placeholder="Add more detail"
        maxLength={10000}
        value={draft.description}
        onChange={(e) => set({ description: e.target.value })}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Status" value={columnId} onChange={(e) => setColumnId(e.target.value)}>
          {columns.map((column) => (
            <option key={column.columnId} value={column.columnId}>
              {column.name}
            </option>
          ))}
        </SelectField>
        <SelectField label="Assignee" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
          <option value="">Unassigned</option>
          {(members ?? []).map((m) => (
            <option key={m.userId} value={m.userId}>
              {fullName(m)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Priority"
          value={draft.priority}
          onChange={(e) => set({ priority: e.target.value as TaskPriority })}
        >
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
        <DateField
          label="Due date"
          placeholder="No due date"
          value={draft.dueDate}
          onChange={(dueDate) => set({ dueDate })}
        />
        {/* an epic isn't planned or estimated itself, its tickets are */}
        {draft.type !== "EPIC" && (
          <>
            <SelectField label="Sprint" value={sprintId} onChange={(e) => setSprintId(e.target.value)}>
              <option value="">Backlog</option>
              {openSprints(sprints ?? []).map((sprint) => (
                <option key={sprint.sprintId} value={sprint.sprintId}>
                  {sprint.name}
                  {sprint.status === "ACTIVE" && " (active)"}
                </option>
              ))}
            </SelectField>
            <SelectField
              label="Story points"
              value={draft.storyPoints}
              onChange={(e) => set({ storyPoints: e.target.value })}
            >
              <option value="">No estimate</option>
              {pointOptions(null).map((points) => (
                <option key={points} value={points}>
                  {points}
                </option>
              ))}
            </SelectField>
            <SelectField label="Epic" value={epicId} onChange={(e) => setEpicId(e.target.value)}>
              <option value="">No epic</option>
              {epics.map((epic) => (
                <option key={epic.taskId} value={epic.taskId}>
                  {epic.key} {epic.title}
                </option>
              ))}
            </SelectField>
          </>
        )}
        <div className="flex flex-col gap-1.5">
          <Label>Labels</Label>
          <LabelPicker labels={labels ?? []} selectedIds={labelIds} onChange={setLabelIds} />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
        <Label htmlFor="create-another" className="mr-auto gap-2">
          <Checkbox
            id="create-another"
            checked={createAnother}
            onCheckedChange={(checked) => setCreateAnother(checked === true)}
          />
          Create another
        </Label>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={createMutation.isPending} disabled={!columnId}>
          Create ticket
        </Button>
      </div>
    </form>
  );
}

interface PanelProps {
  workspace: WorkspaceMembership;
  defaults: CreateTicketDefaults;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  onClose: () => void;
}

// loads the chosen project, then shows its form
function ProjectStep({ projects, defaults, ...props }: PanelProps & { projects: ProjectSummary[] }) {
  const { workspaceId } = props.workspace;
  const [projectId, setProjectId] = useState(
    () => (projects.find((p) => p.projectId === defaults.projectId) ?? projects[0]).projectId
  );
  const { data: project, isError, refetch } = useProject(workspaceId, projectId);

  const projectSelect = (
    <SelectField label="Project" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
      {projects.map((p) => (
        <option key={p.projectId} value={p.projectId}>
          {p.name} ({p.key})
        </option>
      ))}
    </SelectField>
  );

  if (!project) {
    return (
      <div className="mt-6 flex flex-col gap-4">
        {projectSelect}
        {isError ? (
          <div className="flex items-center gap-3">
            <p className="text-sm text-ink-muted">Couldn't load this project.</p>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <Skeleton className="h-64 w-full" />
        )}
      </div>
    );
  }
  return (
    <TicketForm
      // status, assignee, epic and labels belong to one project
      key={projectId}
      {...props}
      project={project}
      projectSelect={projectSelect}
      defaultEpicId={projectId === defaults.projectId ? (defaults.epicId ?? "") : ""}
    />
  );
}

function CreateTicketPanel(props: PanelProps) {
  const { workspace, onClose } = props;
  const { data: projects, isError, refetch } = useProjects(workspace.workspaceId, false);

  if (isError) {
    return (
      <div className="mt-6 flex items-center gap-3">
        <p className="text-sm text-ink-muted">Couldn't load your projects.</p>
        <Button size="sm" variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (!projects) return <Skeleton className="mt-6 h-64 w-full" />;
  if (projects.length === 0) {
    return (
      <div className="mt-6">
        <p className="text-sm text-ink-muted">
          {hasPermission(workspace, P.projectCreate)
            ? "A ticket lives in a project. Create a project first."
            : "A ticket lives in a project. Ask a workspace manager to add you to one."}
        </p>
        <Button className="mt-4" variant="outline" asChild>
          <Link to={`/w/${workspace.slug}/projects`} onClick={onClose}>
            Open projects
          </Link>
        </Button>
      </div>
    );
  }
  return <ProjectStep {...props} projects={projects} />;
}

interface CreateTicketDialogProps {
  workspace: WorkspaceMembership;
  // null = closed
  defaults: CreateTicketDefaults | null;
  onClose: () => void;
}

// create a ticket from anywhere in the workspace
export function CreateTicketDialog({ workspace, defaults, onClose }: CreateTicketDialogProps) {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const hasText = draft.title.trim() !== "" || draft.description.trim() !== "";

  const close = () => {
    setDraft(EMPTY_DRAFT);
    onClose();
  };

  return (
    <Dialog open={defaults !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] max-w-2xl overflow-y-auto"
        onEscapeKeyDown={leaveFieldFirst}
        // a stray click must not throw away what was typed
        onInteractOutside={(e) => hasText && e.preventDefault()}
      >
        <DialogTitle>Create ticket</DialogTitle>
        <DialogDescription>It gets the next number of its project.</DialogDescription>
        {defaults && (
          <CreateTicketPanel
            workspace={workspace}
            defaults={defaults}
            draft={draft}
            onDraftChange={setDraft}
            onClose={close}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
