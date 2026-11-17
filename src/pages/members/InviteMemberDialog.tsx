import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SelectField } from "@/components/fields/selectfield";
import { TextField } from "@/components/fields/textfield";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useRoles } from "@/features/rbac/hooks";
import type { RoleView } from "@/features/rbac/types";
import { grantableRoles } from "@/features/rbac/utils";
import { useInviteMember, workspaceKeys } from "@/features/workspace/hooks";
import { inviteRowSchema, type InviteRowInput } from "@/features/workspace/schemas";
import type { WorkspaceMembership } from "@/features/workspace/types";
import type { ApiClientError } from "@/api/axiosInstance";

interface InviteMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace: WorkspaceMembership;
}

interface InviteFormProps {
  workspace: WorkspaceMembership;
  roles: RoleView[];
  onClose: () => void;
}

function InviteForm({ workspace, roles, onClose }: InviteFormProps) {
  const queryClient = useQueryClient();
  const inviteMutation = useInviteMember(workspace.workspaceId);
  const defaultRoleId = (roles.find((role) => role.isDefault) ?? roles[0]).roleId;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteRowInput>({
    resolver: zodResolver(inviteRowSchema),
    mode: "onBlur",
    defaultValues: { email: "", roleId: defaultRoleId },
  });

  const onSubmit = (data: InviteRowInput) => {
    inviteMutation.mutate(data, {
      onSuccess: (result) => {
        queryClient.invalidateQueries({ queryKey: workspaceKeys.invites(workspace.workspaceId) });
        if (result.emailSent) {
          toast.success(`Invitation sent to ${data.email}`);
        } else {
          toast.warning(`Invitation saved for ${data.email}`, {
            description: "The email didn't send. Resend it from Pending invites.",
          });
        }
        onClose();
      },
      onError: (err: ApiClientError) => {
        toast.error("Couldn't send the invitation", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  return (
    <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        label="Email"
        type="email"
        autoComplete="off"
        placeholder="priya.nair@northwind.com"
        required
        error={errors.email?.message}
        {...register("email")}
      />

      <SelectField label="Role" required error={errors.roleId?.message} {...register("roleId")}>
        {roles.map((role) => (
          <option key={role.roleId} value={role.roleId}>
            {role.name}
          </option>
        ))}
      </SelectField>

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={inviteMutation.isPending}>
          Send invitation
        </Button>
      </div>
    </form>
  );
}

function InviteBody({ workspace, onClose }: Omit<InviteFormProps, "roles">) {
  const { data: roles, isPending, isError } = useRoles(workspace.workspaceId);

  if (isPending) {
    return (
      <div className="mt-6 flex flex-col gap-4">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    );
  }

  const options = grantableRoles(workspace, roles ?? []);

  if (isError || options.length === 0) {
    return (
      <div className="mt-6 flex flex-col gap-4">
        <p className="text-sm text-ink-muted">
          {isError
            ? "Couldn't load roles. Close this and try again."
            : "Your role can't invite people into any of this workspace's roles."}
        </p>
        <div className="flex justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  return <InviteForm workspace={workspace} roles={options} onClose={onClose} />;
}

export function InviteMemberDialog({ open, onOpenChange, workspace }: InviteMemberDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Invite people</DialogTitle>
        <DialogDescription>They'll get an email with a link to join {workspace.name}.</DialogDescription>
        <InviteBody workspace={workspace} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}