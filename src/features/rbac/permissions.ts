import type { WorkspaceMembership } from "@/features/workspace/types";

export const P = {
  inviteCreate: "invite:create",
  projectCreate: "project:create",
  projectUpdate: "project:update",
  projectDelete: "project:delete",
  projectMemberAdd: "project_member:add",
  projectMemberRemove: "project_member:remove",
} as const;

export type PermissionKey = (typeof P)[keyof typeof P];

export function hasPermission(
  workspace: Pick<WorkspaceMembership, "permissions">,
  key: PermissionKey
): boolean {
  return workspace.permissions.includes(key);
}