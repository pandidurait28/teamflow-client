import type { RoleView } from "@/features/rbac/types";
import type { WorkspaceMembership } from "@/features/workspace/types";

export function grantableRoles(
  workspace: Pick<WorkspaceMembership, "isOwner" | "permissions">,
  roles: RoleView[]
): RoleView[] {
  if (workspace.isOwner) return roles;
  const held = new Set(workspace.permissions);
  return roles.filter((role) => role.permissionKeys.every((key) => held.has(key)));
}