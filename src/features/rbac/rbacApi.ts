import { axiosInstance } from "@/api/axiosInstance";
import type { PermissionGroup, RoleView } from "@/features/rbac/types";

export interface CreateRoleInput {
  name: string;
  description?: string;
  permissionKeys: string[];
}

export interface UpdateRoleInput {
  name?: string;
  description?: string | null;
}

export async function listRoles(workspaceId: string): Promise<RoleView[]> {
  const response = await axiosInstance.get(`/workspaces/${workspaceId}/roles`);
  return response.data;
}

export async function listPermissionCatalog(workspaceId: string): Promise<PermissionGroup[]> {
  const response = await axiosInstance.get(`/workspaces/${workspaceId}/roles/permissions`);
  return response.data;
}

export async function createRole(workspaceId: string, input: CreateRoleInput): Promise<RoleView> {
  const response = await axiosInstance.post(`/workspaces/${workspaceId}/roles`, input);
  return response.data;
}

export async function updateRole(
  workspaceId: string,
  roleId: string,
  input: UpdateRoleInput
): Promise<RoleView> {
  const response = await axiosInstance.patch(`/workspaces/${workspaceId}/roles/${roleId}`, input);
  return response.data;
}

export async function setRolePermissions(
  workspaceId: string,
  roleId: string,
  permissionKeys: string[]
): Promise<RoleView> {
  const response = await axiosInstance.put(`/workspaces/${workspaceId}/roles/${roleId}/permissions`, {
    permissionKeys,
  });
  return response.data;
}

export async function setDefaultRole(workspaceId: string, roleId: string): Promise<RoleView> {
  const response = await axiosInstance.post(`/workspaces/${workspaceId}/roles/${roleId}/default`);
  return response.data;
}

export async function deleteRole(
  workspaceId: string,
  roleId: string,
  reassignTo: string
): Promise<void> {
  await axiosInstance.delete(`/workspaces/${workspaceId}/roles/${roleId}`, { params: { reassignTo } });
}