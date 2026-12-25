import { axiosInstance } from "@/api/axiosInstance";
import type {
  BoardColumn,
  ProjectDetail,
  ProjectLabel,
  ProjectMember,
  ProjectStatus,
  ProjectSummary,
} from "@/features/project/types";

const base = (workspaceId: string) => `/workspaces/${workspaceId}/projects`;

// list projects
export async function listProjects(workspaceId: string, archived: boolean): Promise<ProjectSummary[]> {
  const response = await axiosInstance.get(base(workspaceId), { params: { archived } });
  return response.data;
}

// get project
export async function getProject(workspaceId: string, projectId: string): Promise<ProjectDetail> {
  const response = await axiosInstance.get(`${base(workspaceId)}/${projectId}`);
  return response.data;
}

// create project
export async function createProject(
  workspaceId: string,
  input: { name: string; key?: string; description?: string }
): Promise<ProjectDetail> {
  const response = await axiosInstance.post(base(workspaceId), input);
  return response.data;
}

// update project
export async function updateProject(
  workspaceId: string,
  projectId: string,
  input: { name?: string; key?: string; description?: string | null; status?: ProjectStatus; isArchived?: boolean }
): Promise<ProjectDetail> {
  const response = await axiosInstance.patch(`${base(workspaceId)}/${projectId}`, input);
  return response.data;
}

// delete project
export async function deleteProject(workspaceId: string, projectId: string): Promise<void> {
  await axiosInstance.delete(`${base(workspaceId)}/${projectId}`);
}

// list project members
export async function listProjectMembers(workspaceId: string, projectId: string): Promise<ProjectMember[]> {
  const response = await axiosInstance.get(`${base(workspaceId)}/${projectId}/members`);
  return response.data;
}

// add project member
export async function addProjectMember(
  workspaceId: string,
  projectId: string,
  userId: string
): Promise<ProjectMember> {
  const response = await axiosInstance.post(`${base(workspaceId)}/${projectId}/members`, { userId });
  return response.data;
}

// remove project member (also used to leave)
export async function removeProjectMember(
  workspaceId: string,
  projectId: string,
  userId: string
): Promise<void> {
  await axiosInstance.delete(`${base(workspaceId)}/${projectId}/members/${userId}`);
}

// list labels
export async function listLabels(workspaceId: string, projectId: string): Promise<ProjectLabel[]> {
  const response = await axiosInstance.get(`${base(workspaceId)}/${projectId}/labels`);
  return response.data;
}

// create label
export async function createLabel(
  workspaceId: string,
  projectId: string,
  input: { name: string; color: string }
): Promise<ProjectLabel> {
  const response = await axiosInstance.post(`${base(workspaceId)}/${projectId}/labels`, input);
  return response.data;
}

// delete label
export async function deleteLabel(workspaceId: string, projectId: string, labelId: string): Promise<void> {
  await axiosInstance.delete(`${base(workspaceId)}/${projectId}/labels/${labelId}`);
}

export interface ColumnInput {
  name: string;
  color: string | null;
}

// add column at the end of the board
export async function createColumn(
  workspaceId: string,
  projectId: string,
  input: ColumnInput
): Promise<BoardColumn> {
  const response = await axiosInstance.post(`${base(workspaceId)}/${projectId}/columns`, input);
  return response.data;
}

// update column
export async function updateColumn(
  workspaceId: string,
  projectId: string,
  columnId: string,
  input: ColumnInput
): Promise<BoardColumn> {
  const response = await axiosInstance.patch(`${base(workspaceId)}/${projectId}/columns/${columnId}`, input);
  return response.data;
}

// save a new column order, needs every column id
export async function reorderColumns(
  workspaceId: string,
  projectId: string,
  columnIds: string[]
): Promise<BoardColumn[]> {
  const response = await axiosInstance.put(`${base(workspaceId)}/${projectId}/columns/order`, { columnIds });
  return response.data;
}

// delete column, only works when it is empty
export async function deleteColumn(workspaceId: string, projectId: string, columnId: string): Promise<void> {
  await axiosInstance.delete(`${base(workspaceId)}/${projectId}/columns/${columnId}`);
}