import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { TextField } from "@/components/fields/textfield";
import { TextareaField } from "@/components/fields/textareafield";
import { SelectField } from "@/components/fields/selectfield";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { LabelsSection } from "@/features/project/components/labels-section";
import { useDeleteProject, useUpdateProject } from "@/features/project/hooks";
import { projectSettingsSchema, type ProjectSettingsInput } from "@/features/project/schemas";
import { useCurrentProject } from "@/features/project/useCurrentProject";
import { PROJECT_STATUS_OPTIONS } from "@/features/project/utils";
import { hasPermission, P } from "@/features/rbac/permissions";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import type { ApiClientError } from "@/api/axiosInstance";

export function ProjectSettingsPage() {
  const project = useCurrentProject();
  const workspace = useCurrentWorkspace();
  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const listPath = `/w/${workspace.slug}/projects`;
  const canManage = hasPermission(workspace, P.projectUpdate);
  const canDelete = hasPermission(workspace, P.projectDelete);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProjectSettingsInput>({
    resolver: zodResolver(projectSettingsSchema),
    mode: "onBlur",
    defaultValues: {
      name: project.name,
      key: project.key,
      description: project.description ?? "",
      status: project.status,
    },
  });

  const updateMutation = useUpdateProject(workspace.workspaceId, project.projectId);
  const archiveMutation = useUpdateProject(workspace.workspaceId, project.projectId);
  const deleteMutation = useDeleteProject(workspace.workspaceId, project.projectId);

  // members have no access to settings
  if (!canManage) return <Navigate to={`${listPath}/${project.projectId}/board`} replace />;

  const onSubmit = (data: ProjectSettingsInput) => {
    updateMutation.mutate(
      { name: data.name, key: data.key, description: data.description || null, status: data.status },
      {
        onSuccess: (updated) => {
          reset({ name: updated.name, key: updated.key, description: updated.description ?? "", status: updated.status });
          toast.success("Project updated");
        },
        onError: (err: ApiClientError) => {
          if (err.code === "PROJECT_NAME_TAKEN") {
            setError("name", { message: "A project with this name already exists." });
            return;
          }
          if (err.code === "PROJECT_KEY_TAKEN") {
            setError("key", { message: `${err.message}.` });
            return;
          }
          toast.error("Couldn't update project", {
            description: err.message || "Check your connection and try again.",
          });
        },
      }
    );
  };

  const toggleArchive = () => {
    archiveMutation.mutate(
      { isArchived: !project.isArchived },
      {
        onSuccess: () => {
          if (project.isArchived) {
            toast.success("Project restored");
          } else {
            toast.success("Project archived");
            navigate(listPath, { replace: true });
          }
        },
        onError: (err: ApiClientError) => {
          toast.error("Couldn't update project", {
            description: err.message || "Check your connection and try again.",
          });
        },
      }
    );
  };

  const confirmDelete = () => {
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        setDeleteOpen(false);
        toast.success(`Deleted ${project.name}`);
        navigate(listPath, { replace: true });
      },
      onError: (err: ApiClientError) => {
        toast.error("Couldn't delete project", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  return (
    <div className="max-w-3xl px-6 py-6">
      {/* general */}
      <section>
        <h2 className="text-sm font-medium text-ink">General</h2>
        <p className="mt-0.5 text-xs text-ink-muted">Name, description and status of this project.</p>

        <form className="mt-4 flex max-w-lg flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField label="Project name" required error={errors.name?.message} {...register("name")} />
          <div className="flex flex-col gap-1.5">
            <TextField
              label="Key"
              required
              maxLength={10}
              autoComplete="off"
              className="uppercase"
              error={errors.key?.message}
              {...register("key")}
            />
            <p className="text-xs text-ink-muted">
              Starts every ticket number, like {project.key}-12. Changing it updates all existing tickets.
            </p>
          </div>
          <TextareaField
            label="Description"
            placeholder="What is this project about?"
            error={errors.description?.message}
            {...register("description")}
          />
          <SelectField label="Status" error={errors.status?.message} {...register("status")}>
            {PROJECT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
          <div>
            <Button type="submit" loading={updateMutation.isPending} disabled={!isDirty}>
              Save changes
            </Button>
          </div>
        </form>
      </section>

      {/* labels */}
      <LabelsSection workspaceId={workspace.workspaceId} projectId={project.projectId} />

      {/* archive */}
      <section className="mt-6 border-t border-hairline pt-6">
        <h2 className="text-sm font-medium text-ink">
          {project.isArchived ? "Restore project" : "Archive project"}
        </h2>
        <p className="mt-0.5 max-w-lg text-xs text-ink-muted">
          {project.isArchived
            ? "Bring this project back to the active list and the sidebar."
            : "Archived projects are hidden from the sidebar and the active list. You can restore them anytime."}
        </p>
        <Button className="mt-4" variant="outline" loading={archiveMutation.isPending} onClick={toggleArchive}>
          {project.isArchived ? "Restore project" : "Archive project"}
        </Button>
      </section>

      {/* delete */}
      {canDelete && (
        <section className="mt-6 border-t border-hairline pt-6">
          <h2 className="text-sm font-medium text-ink">Delete project</h2>
          <p className="mt-0.5 max-w-lg text-xs text-ink-muted">
            Permanently delete this project with its board, tasks and comments. This can't be undone.
          </p>
          <Button className="mt-4" variant="destructive" onClick={() => setDeleteOpen(true)}>
            Delete project
          </Button>
        </section>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${project.name}"?`}
        description="This permanently deletes the project, its board and every task in it. This can't be undone."
        confirmLabel="Delete project"
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}