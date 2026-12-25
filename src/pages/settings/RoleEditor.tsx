import { useState } from "react";
import { toast } from "sonner";
import { TextField } from "@/components/fields/textfield";
import { TextareaField } from "@/components/fields/textareafield";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DeleteRoleDialog } from "@/pages/settings/DeleteRoleDialog";
import { useSetDefaultRole, useSetRolePermissions, useUpdateRole } from "@/features/rbac/hooks";
import { hasPermission, P } from "@/features/rbac/permissions";
import type { PermissionGroup, RoleView } from "@/features/rbac/types";
import { useRefreshAccess } from "@/features/rbac/useRefreshAccess";
import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { cn } from "@/lib/utils";
import type { ApiClientError } from "@/api/axiosInstance";

interface RoleEditorProps {
  role: RoleView;
  roles: RoleView[];
  catalog: PermissionGroup[];
  onSelect: (roleId: string) => void;
}

const humanize = (value: string) => {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export function RoleEditor({ role, roles, catalog, onSelect }: RoleEditorProps) {
  const workspace = useCurrentWorkspace();
  const refreshAccess = useRefreshAccess();

  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description ?? "");
  const [keys, setKeys] = useState<Set<string>>(() => new Set(role.permissionKeys));
  const [deleteOpen, setDeleteOpen] = useState(false);

  const updateRole = useUpdateRole(workspace.workspaceId);
  const setPermissions = useSetRolePermissions(workspace.workspaceId);
  const setDefault = useSetDefaultRole(workspace.workspaceId);

  const held = new Set(workspace.permissions);
  const manageable = workspace.isOwner || role.permissionKeys.every((key) => held.has(key));
  const canUpdate = hasPermission(workspace, P.roleUpdate) && manageable;
  const canDelete = hasPermission(workspace, P.roleDelete) && manageable && !role.isDefault;
  const canMakeDefault = hasPermission(workspace, P.roleUpdate) && !role.isDefault;
  const hasLockedPermissions = catalog.some((group) => group.permissions.some((p) => !held.has(p.key)));

  const keysChanged = keys.size !== role.permissionKeys.length || role.permissionKeys.some((key) => !keys.has(key));
  const infoChanged = name.trim() !== role.name || description.trim() !== (role.description ?? "");
  const dirty = keysChanged || infoChanged;
  const saving = updateRole.isPending || setPermissions.isPending;

  const toggle = (key: string, on: boolean) => {
    setKeys((prev) => {
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const toggleGroup = (group: PermissionGroup, on: boolean) => {
    setKeys((prev) => {
      const next = new Set(prev);
      for (const permission of group.permissions) {
        if (!held.has(permission.key)) continue;
        if (on) next.add(permission.key);
        else next.delete(permission.key);
      }
      return next;
    });
  };

  const discard = () => {
    setName(role.name);
    setDescription(role.description ?? "");
    setKeys(new Set(role.permissionKeys));
  };

  const save = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error("Role name is required");
      return;
    }

    try {
      if (infoChanged) {
        await updateRole.mutateAsync({
          roleId: role.roleId,
          name: trimmedName,
          description: description.trim() || null,
        });
      }
      if (keysChanged) {
        await setPermissions.mutateAsync({ roleId: role.roleId, permissionKeys: [...keys] });
      }
      toast.success("Role saved");

      if (keysChanged && role.roleId === workspace.role.roleId) {
        try {
          await refreshAccess();
        } catch {
          toast.error("Reload the page to update your access");
        }
      }
    } catch (err) {
      toast.error("Couldn't save the role", {
        description: (err as ApiClientError).message || "Check your connection and try again.",
      });
    }
  };

  const makeDefault = () => {
    setDefault.mutate(role.roleId, {
      onSuccess: () => toast.success(`${role.name} is now the default role`),
      onError: (err: ApiClientError) => {
        toast.error("Couldn't change the default role", {
          description: err.message || "Check your connection and try again.",
        });
      },
    });
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-xl font-medium text-ink">{role.name}</h2>
            {role.isDefault && (
              <span className="rounded-xs bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">Default</span>
            )}
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            <span className="tabular-nums">{role.memberCount}</span> {role.memberCount === 1 ? "member" : "members"}
            {role.isDefault && " · new invitations use this role unless another is picked"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {canMakeDefault && (
            <Button variant="outline" loading={setDefault.isPending} onClick={makeDefault}>
              Make default
            </Button>
          )}
          {canDelete && (
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              Delete
            </Button>
          )}
        </div>
      </div>

      {!canUpdate && (
        <p className="text-xs text-ink-subtle">
          {manageable
            ? "You can view this role but not edit it."
            : "This role has permissions your own role doesn't have, so you can only view it."}
        </p>
      )}

      <div className="flex flex-col gap-4">
        <TextField
          label="Name"
          required
          readOnly={!canUpdate}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextareaField
          label="Description"
          rows={2}
          readOnly={!canUpdate}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-sm font-medium text-ink">Permissions</h3>
          <span className="text-xs tabular-nums text-ink-subtle">{keys.size} selected</span>
        </div>

        {canUpdate && hasLockedPermissions && (
          <p className="text-xs text-ink-subtle">
            Greyed-out permissions aren't part of your own role, so you can't grant them.
          </p>
        )}

        {catalog.map((group) => {
          const toggleable = group.permissions.filter((p) => held.has(p.key));
          const selectedCount = group.permissions.filter((p) => keys.has(p.key)).length;
          const selectedToggleable = toggleable.filter((p) => keys.has(p.key)).length;
          const groupChecked: boolean | "indeterminate" =
            toggleable.length > 0 && selectedToggleable === toggleable.length
              ? true
              : selectedToggleable > 0
                ? "indeterminate"
                : false;

          return (
            <div key={group.resource} className="overflow-hidden rounded-lg border border-hairline">
              <div className="flex h-9 items-center gap-3 border-b border-hairline bg-surface-1 px-3">
                <Checkbox
                  aria-label={`Select all ${humanize(group.resource).toLowerCase()} permissions`}
                  checked={groupChecked}
                  disabled={!canUpdate || toggleable.length === 0}
                  onCheckedChange={(value) => toggleGroup(group, value === true)}
                />
                <span className="text-sm font-medium text-ink">{humanize(group.resource)}</span>
                <span className="ml-auto text-xs tabular-nums text-ink-subtle">
                  {selectedCount}/{group.permissions.length}
                </span>
              </div>

              {group.permissions.map((permission) => {
                const id = `permission-${permission.key}`;
                const allowed = canUpdate && held.has(permission.key);

                return (
                  <div
                    key={permission.key}
                    className="flex h-9 items-center gap-3 border-b border-hairline px-3 transition-colors duration-150 last:border-b-0 hover:bg-surface-2"
                  >
                    <Checkbox
                      id={id}
                      checked={keys.has(permission.key)}
                      disabled={!allowed}
                      onCheckedChange={(value) => toggle(permission.key, value === true)}
                    />
                    <label
                      htmlFor={id}
                      className={cn(
                        "min-w-0 flex-1 truncate text-sm",
                        allowed ? "cursor-pointer text-ink" : "text-ink-muted"
                      )}
                    >
                      {permission.description}
                    </label>
                    <span className="hidden font-mono text-xs text-ink-subtle sm:inline">{permission.key}</span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {dirty && canUpdate && (
        <div className="sticky bottom-0 -mx-6 flex items-center justify-end gap-3 border-t border-hairline bg-canvas px-6 py-3">
          <span className="mr-auto text-sm text-ink-muted">Unsaved changes</span>
          <Button variant="ghost" disabled={saving} onClick={discard}>
            Discard
          </Button>
          <Button loading={saving} onClick={save}>
            Save changes
          </Button>
        </div>
      )}

      <DeleteRoleDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        workspace={workspace}
        role={role}
        roles={roles}
        onDeleted={onSelect}
      />
    </div>
  );
}