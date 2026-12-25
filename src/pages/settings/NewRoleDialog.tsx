import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { SelectField } from "@/components/fields/selectfield";
import { TextField } from "@/components/fields/textfield";
import { TextareaField } from "@/components/fields/textareafield";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useCreateRole } from "@/features/rbac/hooks";
import { createRoleFormSchema, type CreateRoleFormInput } from "@/features/rbac/schemas";
import type { RoleView } from "@/features/rbac/types";
import { grantableRoles } from "@/features/rbac/utils";
import type { WorkspaceMembership } from "@/features/workspace/types";
import type { ApiClientError } from "@/api/axiosInstance";

interface NewRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace: WorkspaceMembership;
  roles: RoleView[];
  onCreated: (role: RoleView) => void;
}

interface NewRoleFormProps extends Omit<NewRoleDialogProps, "open" | "onOpenChange"> {
  onClose: () => void;
}

function NewRoleForm({ workspace, roles, onCreated, onClose }: NewRoleFormProps) {
  const createMutation = useCreateRole(workspace.workspaceId);
  const copyable = grantableRoles(workspace, roles);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateRoleFormInput>({
    resolver: zodResolver(createRoleFormSchema),
    mode: "onBlur",
    defaultValues: { name: "", description: "", copyFromRoleId: "" },
  });

  const onSubmit = (data: CreateRoleFormInput) => {
    const source = copyable.find((role) => role.roleId === data.copyFromRoleId);

    createMutation.mutate(
      {
        name: data.name,
        description: data.description || undefined,
        permissionKeys: source?.permissionKeys ?? [],
      },
      {
        onSuccess: (role) => {
          toast.success(`Role "${role.name}" created`);
          onCreated(role);
          onClose();
        },
        onError: (err: ApiClientError) => {
          if (err.code === "ROLE_NAME_TAKEN") {
            setError("name", { message: err.message || "A role with this name already exists" });
            return;
          }
          toast.error("Couldn't create the role", {
            description: err.message || "Check your connection and try again.",
          });
        },
      }
    );
  };

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        label="Name"
        autoComplete="off"
        placeholder="QA Lead"
        required
        error={errors.name?.message}
        {...register("name")}
      />

      <TextareaField
        label="Description"
        rows={2}
        placeholder="What this role is for"
        error={errors.description?.message}
        {...register("description")}
      />

      <SelectField label="Start from" {...register("copyFromRoleId")}>
        <option value="">Empty role</option>
        {copyable.map((role) => (
          <option key={role.roleId} value={role.roleId}>
            Copy of {role.name}
          </option>
        ))}
      </SelectField>

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={createMutation.isPending}>
          Create role
        </Button>
      </div>
    </form>
  );
}

export function NewRoleDialog({ open, onOpenChange, ...rest }: NewRoleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>New role</DialogTitle>
        <DialogDescription>Pick the permissions on the next screen.</DialogDescription>
        <NewRoleForm {...rest} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}