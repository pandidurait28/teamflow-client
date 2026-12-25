import type { WorkspaceMembership } from "@/features/workspace/types";

export const P = {
  workspaceUpdate: "workspace:update",
  roleRead: "role:read",
  roleCreate: "role:create",
  roleUpdate: "role:update",
  roleDelete: "role:delete",
  memberRead: "member:read",
  memberRemove: "member:remove",
  memberUpdateRole: "member:update_role",
  inviteCreate: "invite:create",
  inviteRead: "invite:read",
  inviteRevoke: "invite:revoke",
  projectRead: "project:read",
  projectCreate: "project:create",
  projectUpdate: "project:update",
  projectDelete: "project:delete",
  projectMemberAdd: "project_member:add",
  projectMemberRemove: "project_member:remove",
  labelManage: "label:manage",
  columnManage: "column:manage",
  sprintManage: "sprint:manage",
  taskRead: "task:read",
  taskCreate: "task:create",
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