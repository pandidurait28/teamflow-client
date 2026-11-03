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

// colors a label can have, saved with the label so they are plain values
export const LABEL_COLORS = [
  "#6366f1",
  "#3b82f6",
  "#06b6d4",
  "#22c55e",
  "#eab308",
  "#f97316",
  "#ef4444",
  "#a855f7",
];