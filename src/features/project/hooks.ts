import { useMutation, useQuery, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";
import {
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  listProjectMembers,
  addProjectMember,
  removeProjectMember,
  listLabels,
  createLabel,
  deleteLabel,
  createColumn,
  updateColumn,
  reorderColumns,
  deleteColumn,
  type ColumnInput,
} from "@/features/project/projectApi";
import { listMembers } from "@/features/workspace/workspaceApi";
import { overviewKeys } from "@/features/overview/hooks";
import type { BoardColumn, ProjectDetail, ProjectLabel, ProjectMember, ProjectStatus } from "@/features/project/types";
import type { ApiClientError } from "@/api/axiosInstance";

export const projectKeys = {
  all: (workspaceId: string) => ["projects", workspaceId] as const,
  list: (workspaceId: string, archived: boolean) => ["projects", workspaceId, "list", archived] as const,
  detail: (workspaceId: string, projectId: string) => ["projects", workspaceId, "detail", projectId] as const,
  members: (workspaceId: string, projectId: string) => ["projects", workspaceId, "members", projectId] as const,
  labels: (workspaceId: string, projectId: string) => ["projects", workspaceId, "labels", projectId] as const,
};

// list projects
export function useProjects(workspaceId: string, archived = false) {
  return useQuery({
    queryKey: projectKeys.list(workspaceId, archived),
    queryFn: () => listProjects(workspaceId, archived),
  });
}

// get project
export function useProject(workspaceId: string, projectId: string) {
  return useQuery({
    queryKey: projectKeys.detail(workspaceId, projectId),
    queryFn: () => getProject(workspaceId, projectId),
    retry: false,
  });
}

// mutation that refreshes every project query after it succeeds
function useProjectMutation<TData, TVars>(
  workspaceId: string,
  mutationFn: (vars: TVars) => Promise<TData>,
  options?: UseMutationOptions<TData, ApiClientError, TVars>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    ...options,
    onSuccess: (...args) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all(workspaceId) });
      void queryClient.invalidateQueries({ queryKey: overviewKeys.all(workspaceId) });
      return options?.onSuccess?.(...args);
    },
  });
}

// create project
export function useCreateProject(
  workspaceId: string,
  options?: UseMutationOptions<ProjectDetail, ApiClientError, { name: string; key?: string; description?: string }>
) {
  return useProjectMutation(workspaceId, (input) => createProject(workspaceId, input), options);
}

// update project
export function useUpdateProject(
  workspaceId: string,
  projectId: string,
  options?: UseMutationOptions<
    ProjectDetail,
    ApiClientError,
    { name?: string; key?: string; description?: string | null; status?: ProjectStatus; isArchived?: boolean }
  >
) {
  const queryClient = useQueryClient();

  return useProjectMutation(workspaceId, (input) => updateProject(workspaceId, projectId, input), {
    ...options,
    onSuccess: (...args) => {
      // a new key changes the number of every ticket
      void queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
      return options?.onSuccess?.(...args);
    },
  });
}

// delete project
export function useDeleteProject(
  workspaceId: string,
  projectId: string,
  options?: UseMutationOptions<void, ApiClientError, void>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteProject(workspaceId, projectId),
    ...options,
    onSuccess: (...args) => {
      // page navigates away first, then the cache drops the project
      const result = options?.onSuccess?.(...args);
      queryClient.removeQueries({ queryKey: projectKeys.detail(workspaceId, projectId) });
      queryClient.removeQueries({ queryKey: projectKeys.members(workspaceId, projectId) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all(workspaceId) });
      void queryClient.invalidateQueries({ queryKey: overviewKeys.all(workspaceId) });
      return result;
    },
  });
}

// list project members
export function useProjectMembers(workspaceId: string, projectId: string) {
  return useQuery({
    queryKey: projectKeys.members(workspaceId, projectId),
    queryFn: () => listProjectMembers(workspaceId, projectId),
  });
}

// add project member
export function useAddProjectMember(
  workspaceId: string,
  projectId: string,
  options?: UseMutationOptions<ProjectMember, ApiClientError, string>
) {
  return useProjectMutation(workspaceId, (userId) => addProjectMember(workspaceId, projectId, userId), options);
}

// remove project member
export function useRemoveProjectMember(
  workspaceId: string,
  projectId: string,
  options?: UseMutationOptions<void, ApiClientError, string>
) {
  return useProjectMutation(workspaceId, (userId) => removeProjectMember(workspaceId, projectId, userId), options);
}

// workspace members, used to pick who to add to a project
export function useWorkspaceMembers(workspaceId: string, enabled = true) {
  return useQuery({
    queryKey: ["workspace-members", workspaceId],
    queryFn: () => listMembers(workspaceId),
    enabled,
  });
}

// labels of a project
export function useLabels(workspaceId: string, projectId: string) {
  return useQuery({
    queryKey: projectKeys.labels(workspaceId, projectId),
    queryFn: () => listLabels(workspaceId, projectId),
  });
}

// create label
export function useCreateLabel(
  workspaceId: string,
  projectId: string,
  options?: UseMutationOptions<ProjectLabel, ApiClientError, { name: string; color: string }>
) {
  return useProjectMutation(workspaceId, (input) => createLabel(workspaceId, projectId, input), options);
}

// delete label, cards lose the chip so the task lists refresh too
export function useDeleteLabel(
  workspaceId: string,
  projectId: string,
  options?: UseMutationOptions<void, ApiClientError, string>
) {
  const queryClient = useQueryClient();

  return useProjectMutation(workspaceId, (labelId) => deleteLabel(workspaceId, projectId, labelId), {
    ...options,
    onSuccess: (...args) => {
      void queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
      return options?.onSuccess?.(...args);
    },
  });
}

// add column
export function useCreateColumn(workspaceId: string, projectId: string) {
  return useProjectMutation<BoardColumn, ColumnInput>(workspaceId, (input) =>
    createColumn(workspaceId, projectId, input)
  );
}

// rename or recolor column
export function useUpdateColumn(workspaceId: string, projectId: string) {
  return useProjectMutation<BoardColumn, ColumnInput & { columnId: string }>(
    workspaceId,
    ({ columnId, ...input }) => updateColumn(workspaceId, projectId, columnId, input)
  );
}

// reorder columns
export function useReorderColumns(workspaceId: string, projectId: string) {
  return useProjectMutation<BoardColumn[], string[]>(workspaceId, (columnIds) =>
    reorderColumns(workspaceId, projectId, columnIds)
  );
}

// delete column
export function useDeleteColumn(workspaceId: string, projectId: string) {
  return useProjectMutation<void, string>(workspaceId, (columnId) =>
    deleteColumn(workspaceId, projectId, columnId)
  );
}