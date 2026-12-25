import { useState } from "react";
import { toast } from "sonner";
import { SelectField } from "@/components/fields/selectfield";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useDeleteRole } from "@/features/rbac/hooks";
import type { RoleView } from "@/features/rbac/types";
import { useRefreshAccess } from "@/features/rbac/useRefreshAccess";
import { grantableRoles } from "@/features/rbac/utils";
import type { WorkspaceMembership } from "@/features/workspace/types";
import type { ApiClientError } from "@/api/axiosInstance";

interface DeleteRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace: WorkspaceMembership;
  role: RoleView;
  roles: RoleView[];
  onDeleted: (nextRoleId: string) => void;
}

interface DeleteRoleFormProps extends Omit<DeleteRoleDialogProps, "open" | "onOpenChange"> {
  onClose: () => void;
}

function DeleteRoleForm({ workspace, role, roles, onDeleted, onClose }: DeleteRoleFormProps) {
  const deleteMutation = useDeleteRole(workspace.workspaceId);
  const refreshAccess = useRefreshAccess();

  const targets = grantableRoles(workspace, roles).filter((r) => r.roleId !== role.roleId);
  const [targetId, setTargetId] = useState((targets.find((r) => r.isDefault) ?? targets[0])?.roleId ?? "");

  const confirm = () => {
    deleteMutation.mutate(
      { roleId: role.roleId, reassignTo: targetId },
      {
        onSuccess: async () => {
          toast.success(`Role "${role.name}" deleted`);
          if (role.roleId === workspace.role.roleId) {
            try {
              await refreshAccess();
            } catch {
              toast.error("Reload the page to update your access");
            }
          }
          onClose();
          onDeleted(targetId);
        },
        onError: (err: ApiClientError) => {
          toast.error("Couldn't delete the role", {
            description: err.message || "Check your connection and try again.",
          });
        },
      }
    );
  };

  if (targets.length === 0) {
    return (
      <div className="mt-6 flex flex-col gap-4">
        <p className="text-sm text-ink-muted">
          There's no other role you can move people to. Create another role first.
        </p>
        <div className="flex justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-4">
      <SelectField
        label="Move people to"
        value={targetId}
        onChange={(e) => setTargetId(e.target.value)}
      >
        {targets.map((r) => (
          <option key={r.roleId} value={r.roleId}>
            {r.name}
          </option>
        ))}
      </SelectField>

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" variant="destructive" loading={deleteMutation.isPending} onClick={confirm}>
          Delete role
        </Button>
      </div>
    </div>
  );
}

export function DeleteRoleDialog({ open, onOpenChange, ...rest }: DeleteRoleDialogProps) {
  const { role } = rest;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Delete "{role.name}"?</DialogTitle>
        <DialogDescription>
          {role.memberCount > 0
            ? `${role.memberCount} ${role.memberCount === 1 ? "member has" : "members have"} this role. They move to the role you choose below, along with any pending invitations.`
            : "Nobody has this role. Any pending invitations for it move to the role you choose below."}
        </DialogDescription>
        <DeleteRoleForm {...rest} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}