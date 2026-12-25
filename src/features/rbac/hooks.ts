import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRole,
  deleteRole,
  listPermissionCatalog,
  listRoles,
  setDefaultRole,
  setRolePermissions,
  updateRole,
  type CreateRoleInput,
  type UpdateRoleInput,
} from "@/features/rbac/rbacApi";
import type { RoleView } from "@/features/rbac/types";
import { workspaceKeys } from "@/features/workspace/hooks";
import type { ApiClientError } from "@/api/axiosInstance";

export const rbacKeys = {
  roles: (workspaceId: string) => ["workspace", workspaceId, "roles"] as const,
  catalog: (workspaceId: string) => ["workspace", workspaceId, "permission-catalog"] as const,
};

export function useRoles(workspaceId: string, enabled = true) {
  return useQuery({
    queryKey: rbacKeys.roles(workspaceId),
    queryFn: () => listRoles(workspaceId),
    staleTime: 30_000,
    enabled,
  });
}

export function usePermissionCatalog(workspaceId: string, enabled = true) {
  return useQuery({
    queryKey: rbacKeys.catalog(workspaceId),
    queryFn: () => listPermissionCatalog(workspaceId),
    staleTime: 5 * 60_000,
    enabled,
  });
}

// roles change who can do what, so people, invites and role lists all refresh
function useRolesChanged(workspaceId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: rbacKeys.roles(workspaceId) }),
      queryClient.invalidateQueries({ queryKey: workspaceKeys.members(workspaceId) }),
      queryClient.invalidateQueries({ queryKey: workspaceKeys.invites(workspaceId) }),
    ]);
}

export function useCreateRole(workspaceId: string) {
  const changed = useRolesChanged(workspaceId);
  return useMutation<RoleView, ApiClientError, CreateRoleInput>({
    mutationFn: (input) => createRole(workspaceId, input),
    onSuccess: changed,
  });
}

export function useUpdateRole(workspaceId: string) {
  const changed = useRolesChanged(workspaceId);
  return useMutation<RoleView, ApiClientError, { roleId: string } & UpdateRoleInput>({
    mutationFn: ({ roleId, ...input }) => updateRole(workspaceId, roleId, input),
    onSuccess: changed,
  });
}

export function useSetRolePermissions(workspaceId: string) {
  const changed = useRolesChanged(workspaceId);
  return useMutation<RoleView, ApiClientError, { roleId: string; permissionKeys: string[] }>({
    mutationFn: ({ roleId, permissionKeys }) => setRolePermissions(workspaceId, roleId, permissionKeys),
    onSuccess: changed,
  });
}

export function useSetDefaultRole(workspaceId: string) {
  const changed = useRolesChanged(workspaceId);
  return useMutation<RoleView, ApiClientError, string>({
    mutationFn: (roleId) => setDefaultRole(workspaceId, roleId),
    onSuccess: changed,
  });
}

export function useDeleteRole(workspaceId: string) {
  const changed = useRolesChanged(workspaceId);
  return useMutation<void, ApiClientError, { roleId: string; reassignTo: string }>({
    mutationFn: ({ roleId, reassignTo }) => deleteRole(workspaceId, roleId, reassignTo),
    onSuccess: changed,
  });
}