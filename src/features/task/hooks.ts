import { useMutation, useQuery, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import {
  listTasks,
  listTaskHistory,
  getTask,
  createTask,
  updateTask,
  moveTask,
  planTask,
  deleteTask,
  type CreateTaskInput,
  type UpdateTaskInput,
  type MoveTaskInput,
  type PlanTaskInput,
  type TaskRef,
} from "@/features/task/taskApi";
import { overviewKeys } from "@/features/overview/hooks";
import { projectKeys } from "@/features/project/hooks";
import { applyMove, applyPlan } from "@/features/task/utils";
import type { TaskCard, TaskDetail } from "@/features/task/types";
import type { ApiClientError } from "@/api/axiosInstance";

export const taskKeys = {
  all: (projectId: string) => ["tasks", projectId] as const,
  list: (projectId: string) => ["tasks", projectId, "list"] as const,
  detail: (projectId: string, taskId: string) => ["tasks", projectId, "detail", taskId] as const,
  history: (projectId: string, taskId: string) => ["tasks", projectId, "history", taskId] as const,
  comments: (projectId: string, taskId: string) => ["tasks", projectId, "comments", taskId] as const,
  checklists: (projectId: string, taskId: string) => ["tasks", projectId, "checklists", taskId] as const,
  attachments: (projectId: string, taskId: string) => ["tasks", projectId, "attachments", taskId] as const,
};

// list tasks
export function useTasks(workspaceId: string, projectId: string) {
  return useQuery({
    queryKey: taskKeys.list(projectId),
    queryFn: () => listTasks(workspaceId, projectId),
  });
}

// get one task, only when an id is given
export function useTask(workspaceId: string, projectId: string, taskId: string | null) {
  return useQuery({
    queryKey: taskKeys.detail(projectId, taskId ?? ""),
    queryFn: () => getTask(workspaceId, projectId, taskId as string),
    enabled: !!taskId,
    retry: false,
  });
}

// change history of a task
export function useTaskHistory(ref: TaskRef) {
  return useQuery({
    queryKey: taskKeys.history(ref.projectId, ref.taskId),
    queryFn: () => listTaskHistory(ref),
  });
}

// mutation on something inside a task, refreshes that part and the counts on the cards
export function useTaskPartMutation<TData, TVars>(
  ref: TaskRef,
  part: "comments" | "checklists" | "attachments",
  mutationFn: (vars: TVars) => Promise<TData>
) {
  const queryClient = useQueryClient();

  return useMutation<TData, ApiClientError, TVars>({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.list(ref.projectId) });
      void queryClient.invalidateQueries({ queryKey: overviewKeys.all(ref.workspaceId) });
      // awaited, so a form only clears once the new entry is on screen
      return queryClient.invalidateQueries({ queryKey: taskKeys[part](ref.projectId, ref.taskId) });
    },
  });
}

// mutation that refreshes tasks and the project counts after it succeeds
function useTaskMutation<TData, TVars>(
  workspaceId: string,
  projectId: string,
  mutationFn: (vars: TVars) => Promise<TData>,
  options?: UseMutationOptions<TData, ApiClientError, TVars>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    ...options,
    onSuccess: (...args) => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all(workspaceId) });
      void queryClient.invalidateQueries({ queryKey: overviewKeys.all(workspaceId) });
      return options?.onSuccess?.(...args);
    },
  });
}

// create task
export function useCreateTask(
  workspaceId: string,
  projectId: string,
  options?: UseMutationOptions<TaskDetail, ApiClientError, CreateTaskInput>
) {
  return useTaskMutation(workspaceId, projectId, (input) => createTask(workspaceId, projectId, input), options);
}

// update task
export function useUpdateTask(
  workspaceId: string,
  projectId: string,
  taskId: string,
  options?: UseMutationOptions<TaskDetail, ApiClientError, UpdateTaskInput>
) {
  return useTaskMutation(
    workspaceId,
    projectId,
    (input) => updateTask(workspaceId, projectId, taskId, input),
    options
  );
}

// delete task
export function useDeleteTask(
  workspaceId: string,
  projectId: string,
  options?: UseMutationOptions<void, ApiClientError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => deleteTask(workspaceId, projectId, taskId),
    ...options,
    onSuccess: (...args) => {
      const result = options?.onSuccess?.(...args);
      // the panel is still open here, refetching the deleted task would only give 404s
      void queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId), refetchType: "none" });
      void queryClient.invalidateQueries({ queryKey: taskKeys.list(projectId) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all(workspaceId) });
      void queryClient.invalidateQueries({ queryKey: overviewKeys.all(workspaceId) });
      return result;
    },
  });
}

// changes the task list right away and rolls back if the server says no
function useInstantTaskMutation<TVars extends { taskId: string }>(
  workspaceId: string,
  projectId: string,
  mutationFn: (vars: TVars) => Promise<TaskCard>,
  apply: (tasks: TaskCard[], vars: TVars) => TaskCard[]
) {
  const queryClient = useQueryClient();
  const listKey = taskKeys.list(projectId);

  return useMutation<TaskCard, ApiClientError, TVars, { previous?: TaskCard[] }>({
    mutationFn,
    onMutate: (vars) => {
      void queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<TaskCard[]>(listKey);
      if (previous) queryClient.setQueryData<TaskCard[]>(listKey, apply(previous, vars));
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(listKey, context.previous);
    },
    onSettled: (_data, _error, { taskId }) => {
      void queryClient.invalidateQueries({ queryKey: listKey });
      void queryClient.invalidateQueries({ queryKey: taskKeys.detail(projectId, taskId) });
      void queryClient.invalidateQueries({ queryKey: taskKeys.history(projectId, taskId) });
      void queryClient.invalidateQueries({ queryKey: overviewKeys.all(workspaceId) });
    },
  });
}

// move task on the board
export function useMoveTask(workspaceId: string, projectId: string) {
  return useInstantTaskMutation<MoveTaskInput>(
    workspaceId,
    projectId,
    (input) => moveTask(workspaceId, projectId, input),
    (tasks, { taskId, columnId, position }) => applyMove(tasks, taskId, columnId, position)
  );
}

// put a task in a sprint or the backlog
export function usePlanTask(workspaceId: string, projectId: string) {
  return useInstantTaskMutation<PlanTaskInput>(
    workspaceId,
    projectId,
    (input) => planTask(workspaceId, projectId, input),
    applyPlan
  );
}

// set the story points from a list
export function useEstimateTask(workspaceId: string, projectId: string) {
  return useInstantTaskMutation<{ taskId: string; storyPoints: number | null }>(
    workspaceId,
    projectId,
    ({ taskId, storyPoints }) => updateTask(workspaceId, projectId, taskId, { storyPoints }),
    (tasks, { taskId, storyPoints }) => tasks.map((t) => (t.taskId === taskId ? { ...t, storyPoints } : t))
  );
}
