import type { RoleSummary } from "@/features/workspace/types";

export type ProjectStatus = "active" | "on_hold" | "completed";

export interface ProjectSummary {
  projectId: string;
  name: string;
  // prefix of its ticket numbers
  key: string;
  description: string | null;
  status: ProjectStatus;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  taskCount: number;
}

export interface BoardColumn {
  columnId: string;
  name: string;
  position: number;
  color: string | null;
}

export interface ProjectDetail extends ProjectSummary {
  workspaceId: string;
  createdBy: string;
  isMember: boolean;
  board: { boardId: string; name: string; columns: BoardColumn[] } | null;
}

export interface ProjectMember {
  userId: string;
  firstName: string;
  lastName: string | null;
  email: string;
  avatarUrl: string | null;
  workspaceRole: RoleSummary | null;
  isCreator: boolean;
  joinedAt: string;
}

export interface ProjectLabel {
  labelId: string;
  name: string;
  color: string;
}