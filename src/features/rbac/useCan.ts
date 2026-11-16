import { useCurrentWorkspace } from "@/features/workspace/useCurrentWorkspace";
import { hasPermission, type PermissionKey } from "@/features/rbac/permissions";

export function useCan() {
  const workspace = useCurrentWorkspace();
  return (key: PermissionKey) => hasPermission(workspace, key);
}