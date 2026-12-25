import { axiosInstance } from "@/api/axiosInstance";
import type { MyTasksView, SearchResults, TaskListItem, WorkspaceSummary } from "@/features/overview/types";

const base = (workspaceId: string) => `/workspaces/${workspaceId}/overview`;

// my tasks across projects
export async function listMyTasks(workspaceId: string, view: MyTasksView): Promise<TaskListItem[]> {
  const response = await axiosInstance.get(`${base(workspaceId)}/my-tasks`, { params: { view } });
  return response.data;
}

// projects and tasks matching a text
export async function searchWorkspace(workspaceId: string, q: string): Promise<SearchResults> {
  const response = await axiosInstance.get(`${base(workspaceId)}/search`, { params: { q } });
  return response.data;
}

// dashboard numbers, today is the user's local date
export async function getSummary(workspaceId: string, today: string): Promise<WorkspaceSummary> {
  const response = await axiosInstance.get(`${base(workspaceId)}/summary`, { params: { today } });
  return response.data;
}
