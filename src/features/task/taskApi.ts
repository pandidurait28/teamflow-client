import { axiosInstance } from "@/api/axiosInstance";
import type { TaskCard, TaskDetail, TaskPriority } from "@/features/task/types";

const base = (workspaceId: string, projectId: string) =>
  `/workspaces/${workspaceId}/projects/${projectId}/tasks`;

export interface CreateTaskInput {
  columnId: string;
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string | null;
  assigneeId?: string | null;
  labelIds?: string[];
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
  assigneeId?: string | null;
  labelIds?: string[];
}

export interface MoveTaskInput {
  taskId: string;
  columnId: string;
  position: number;
}

// list tasks
export async function listTasks(workspaceId: string, projectId: string): Promise<TaskCard[]> {
  const response = await axiosInstance.get(base(workspaceId, projectId));
  return response.data;
}

// get task
export async function getTask(workspaceId: string, projectId: string, taskId: string): Promise<TaskDetail> {
  const response = await axiosInstance.get(`${base(workspaceId, projectId)}/${taskId}`);
  return response.data;
}

// create task
export async function createTask(
  workspaceId: string,
  projectId: string,
  input: CreateTaskInput
): Promise<TaskDetail> {
  const response = await axiosInstance.post(base(workspaceId, projectId), input);
  return response.data;
}

// update task
export async function updateTask(
  workspaceId: string,
  projectId: string,
  taskId: string,
  input: UpdateTaskInput
): Promise<TaskDetail> {
  const response = await axiosInstance.patch(`${base(workspaceId, projectId)}/${taskId}`, input);
  return response.data;
}

// move task
export async function moveTask(
  workspaceId: string,
  projectId: string,
  input: MoveTaskInput
): Promise<TaskCard> {
  const response = await axiosInstance.patch(`${base(workspaceId, projectId)}/${input.taskId}/move`, {
    columnId: input.columnId,
    position: input.position,
  });
  return response.data;
}

// delete task
export async function deleteTask(workspaceId: string, projectId: string, taskId: string): Promise<void> {
  await axiosInstance.delete(`${base(workspaceId, projectId)}/${taskId}`);
}