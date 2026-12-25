import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { TextField } from "@/components/fields/textfield";
import { TextareaField } from "@/components/fields/textareafield";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useCreateProject } from "@/features/project/hooks";
import { projectFormSchema, type ProjectFormInput } from "@/features/project/schemas";
import { keyFromName } from "@/features/project/utils";
import type { WorkspaceMembership } from "@/features/workspace/types";
import type { ApiClientError } from "@/api/axiosInstance";

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace: WorkspaceMembership;
}

function CreateProjectForm({ workspace, onClose }: { workspace: WorkspaceMembership; onClose: () => void }) {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    control,
    formState: { errors },
  } = useForm<ProjectFormInput>({
    resolver: zodResolver(projectFormSchema),
    mode: "onBlur",
    defaultValues: { name: "", key: "", description: "" },
  });

  const name = useWatch({ control, name: "name" });
  const createMutation = useCreateProject(workspace.workspaceId);

  const onSubmit = (data: ProjectFormInput) => {
    createMutation.mutate(
      { name: data.name, key: data.key || undefined, description: data.description || undefined },
      {
        onSuccess: (project) => {
          onClose();
          navigate(`/w/${workspace.slug}/projects/${project.projectId}/board`);
        },
        onError: (err: ApiClientError) => {
          if (err.code === "PROJECT_NAME_TAKEN") {
            setError("name", { message: "A project with this name already exists." });
            setFocus("name");
            return;
          }
          if (err.code === "PROJECT_KEY_TAKEN") {
            setError("key", { message: `${err.message}.` });
            setFocus("key");
            return;
          }
          toast.error("Couldn't create project", {
            description: err.message || "Check your connection and try again.",
          });
        },
      }
    );
  };

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        label="Project name"
        placeholder="Orbit Freight pilot"
        autoComplete="off"
        autoFocus
        required
        error={errors.name?.message}
        {...register("name")}
      />
      <div className="flex flex-col gap-1.5">
        <TextField
          label="Key"
          placeholder={name.trim() ? keyFromName(name) : "OFP"}
          autoComplete="off"
          maxLength={10}
          className="uppercase placeholder:normal-case"
          error={errors.key?.message}
          {...register("key")}
        />
        <p className="text-xs text-ink-muted">Starts every ticket number, like OFP-12. Leave it empty to get one from the name.</p>
      </div>
      <TextareaField
        label="Description"
        placeholder="What is this project about?"
        error={errors.description?.message}
        {...register("description")}
      />
      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={createMutation.isPending}>
          Create project
        </Button>
      </div>
    </form>
  );
}

export function CreateProjectDialog({ open, onOpenChange, workspace }: CreateProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>New project</DialogTitle>
        <DialogDescription>A board with To do, In progress and Done columns is created for you.</DialogDescription>
        <CreateProjectForm workspace={workspace} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}