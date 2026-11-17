import { useQuery } from "@tanstack/react-query";
import { listRoles } from "@/features/rbac/rbacApi";

export const rbacKeys = {
  roles: (workspaceId: string) => ["workspace", workspaceId, "roles"] as const,
};

export function useRoles(workspaceId: string, enabled = true) {
  return useQuery({
    queryKey: rbacKeys.roles(workspaceId),
    queryFn: () => listRoles(workspaceId),
    staleTime: 30_000,
    enabled,
  });
}