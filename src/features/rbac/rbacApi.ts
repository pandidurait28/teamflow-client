import { axiosInstance } from "@/api/axiosInstance";
import type { RoleView } from "@/features/rbac/types";

export async function listRoles(workspaceId: string): Promise<RoleView[]> {
  const response = await axiosInstance.get(`/workspaces/${workspaceId}/roles`);
  return response.data;
}