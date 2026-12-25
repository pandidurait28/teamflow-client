import { axiosInstance } from "@/api/axiosInstance";
import type { Sprint } from "@/features/sprint/types";

const base = (workspaceId: string, projectId: string) =>
  `/workspaces/${workspaceId}/projects/${projectId}/sprints`;

export interface UpdateSprintInput {
  sprintId: string;
  name?: string;
  goal?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}

export interface StartSprintInput extends UpdateSprintInput {
  startDate: string;
  endDate: string;
}

export interface CompleteSprintInput {
  sprintId: string;
  // where unfinished tickets go, null = backlog
  moveToSprintId: string | null;
}

// list sprints, oldest first
export async function listSprints(workspaceId: string, projectId: string): Promise<Sprint[]> {
  const response = await axiosInstance.get(base(workspaceId, projectId));
  return response.data;
}

// create sprint, the server names it "Sprint 4"
export async function createSprint(workspaceId: string, projectId: string): Promise<Sprint> {
  const response = await axiosInstance.post(base(workspaceId, projectId), {});
  return response.data;
}

// update sprint
export async function updateSprint(
  workspaceId: string,
  projectId: string,
  { sprintId, ...input }: UpdateSprintInput
): Promise<Sprint> {
  const response = await axiosInstance.patch(`${base(workspaceId, projectId)}/${sprintId}`, input);
  return response.data;
}

// start sprint
export async function startSprint(
  workspaceId: string,
  projectId: string,
  { sprintId, ...input }: StartSprintInput
): Promise<Sprint> {
  const response = await axiosInstance.post(`${base(workspaceId, projectId)}/${sprintId}/start`, input);
  return response.data;
}

// complete sprint
export async function completeSprint(
  workspaceId: string,
  projectId: string,
  { sprintId, moveToSprintId }: CompleteSprintInput
): Promise<Sprint> {
  const response = await axiosInstance.post(`${base(workspaceId, projectId)}/${sprintId}/complete`, {
    moveToSprintId,
  });
  return response.data;
}

// delete sprint
export async function deleteSprint(workspaceId: string, projectId: string, sprintId: string): Promise<void> {
  await axiosInstance.delete(`${base(workspaceId, projectId)}/${sprintId}`);
}
