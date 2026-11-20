import type { WorkspaceMembership } from "@/features/workspace/types";

export const P = {
  memberRead: "member:read",
  memberRemove: "member:remove",
  memberUpdateRole: "member:update_role",
  inviteCreate: "invite:create",
  inviteRead: "invite:read",
  inviteRevoke: "invite:revoke",
  projectCreate: "project:create",
  projectUpdate: "project:update",
  projectDelete: "project:delete",
  projectMemberAdd: "project_member:add",
  projectMemberRemove: "project_member:remove",
  taskUpdate: "task:update",
  taskMove: "task:move",
  taskDelete: "task:delete",
  taskDeleteAny: "task:delete_any",
} as const;

export type PermissionKey = (typeof P)[keyof typeof P];

export function hasPermission(
  workspace: Pick<WorkspaceMembership, "permissions">,
  key: PermissionKey
): boolean {
  return workspace.permissions.includes(key);
}