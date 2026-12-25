import { axiosInstance } from "@/api/axiosInstance";
import type { TaskCard, TaskDetail, TaskHistoryEntry, TaskPriority, TaskType } from "@/features/task/types";

const base = (workspaceId: string, projectId: string) =>
  `/workspaces/${workspaceId}/projects/${projectId}/tasks`;

// points at one task, comments, checklists and attachments live under it
export interface TaskRef {
  workspaceId: string;
  projectId: string;
  taskId: string;
}

export const taskPath = ({ workspaceId, projectId, taskId }: TaskRef) =>
  `${base(workspaceId, projectId)}/${taskId}`;

export interface CreateTaskInput {
  columnId: string;
  title: string;
  description?: string;
  type?: TaskType;
  epicId?: string | null;
  sprintId?: string | null;
  storyPoints?: number | null;
  priority?: TaskPriority;
  dueDate?: string | null;
  assigneeId?: string | null;
  labelIds?: string[];
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  type?: TaskType;
  epicId?: string | null;
  sprintId?: string | null;
  storyPoints?: number | null;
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

export interface PlanTaskInput {
  taskId: string;
  // null = backlog, the name is only for the instant update
  sprint: TaskCard["sprint"];
  // null = at the end
  beforeTaskId: string | null;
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

// every recorded change, newest first
export async function listTaskHistory(ref: TaskRef): Promise<TaskHistoryEntry[]> {
  const response = await axiosInstance.get(`${taskPath(ref)}/history`);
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

// plan task, sprint and place in the backlog
export async function planTask(
  workspaceId: string,
  projectId: string,
  input: PlanTaskInput
): Promise<TaskCard> {
  const response = await axiosInstance.patch(`${base(workspaceId, projectId)}/${input.taskId}/plan`, {
    sprintId: input.sprint?.sprintId ?? null,
    beforeTaskId: input.beforeTaskId,
  });
  return response.data;
}

// delete task
export async function deleteTask(workspaceId: string, projectId: string, taskId: string): Promise<void> {
  await axiosInstance.delete(`${base(workspaceId, projectId)}/${taskId}`);
}