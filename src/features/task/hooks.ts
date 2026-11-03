import { useMutation, useQuery, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import {
  listTasks,
  getTask,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  type CreateTaskInput,
  type UpdateTaskInput,
  type MoveTaskInput,
} from "@/features/task/taskApi";
import { projectKeys } from "@/features/project/hooks";
import { applyMove } from "@/features/task/utils";
import type { TaskCard, TaskDetail } from "@/features/task/types";
import type { ApiClientError } from "@/api/axiosInstance";

export const taskKeys = {
  all: (projectId: string) => ["tasks", projectId] as const,
  list: (projectId: string) => ["tasks", projectId, "list"] as const,
  detail: (projectId: string, taskId: string) => ["tasks", projectId, "detail", taskId] as const,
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
      queryClient.removeQueries({ queryKey: taskKeys.detail(projectId, args[1]) });
      void queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all(workspaceId) });
      return result;
    },
  });
}

// move task, the board updates instantly and rolls back if the server says no
export function useMoveTask(workspaceId: string, projectId: string) {
  const queryClient = useQueryClient();
  const listKey = taskKeys.list(projectId);

  return useMutation<TaskCard, ApiClientError, MoveTaskInput, { previous?: TaskCard[] }>({
    mutationFn: (input) => moveTask(workspaceId, projectId, input),
    onMutate: async (input) => {
      void queryClient.cancelQueries({ queryKey: listKey });
      const previous = queryClient.getQueryData<TaskCard[]>(listKey);
      if (previous) {
        queryClient.setQueryData<TaskCard[]>(
          listKey,
          applyMove(previous, input.taskId, input.columnId, input.position)
        );
      }
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(listKey, context.previous);
    },
    onSettled: (_data, _error, input) => {
      void queryClient.invalidateQueries({ queryKey: listKey });
      void queryClient.invalidateQueries({ queryKey: taskKeys.detail(projectId, input.taskId) });
    },
  });
}