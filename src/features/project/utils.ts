import type { WorkspaceRole } from "@/features/workspace/types";
import type { ProjectStatus } from "@/features/project/types";

// admins and managers manage projects
export function canManageProjects(role: WorkspaceRole): boolean {
  return role === "SUPER_ADMIN" || role === "MANAGER";
}

export const PROJECT_STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "on_hold", label: "On hold" },
  { value: "completed", label: "Completed" },
];

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  active: "Active",
  on_hold: "On hold",
  completed: "Completed",
};