import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  completeSprint,
  createSprint,
  deleteSprint,
  listSprints,
  startSprint,
  updateSprint,
  type CompleteSprintInput,
  type StartSprintInput,
  type UpdateSprintInput,
} from "@/features/sprint/sprintApi";
import { taskKeys } from "@/features/task/hooks";
import type { Sprint } from "@/features/sprint/types";
import type { ApiClientError } from "@/api/axiosInstance";

const sprintsKey = (projectId: string) => ["sprints", projectId] as const;

// list sprints
export function useSprints(workspaceId: string, projectId: string) {
  return useQuery({
    queryKey: sprintsKey(projectId),
    queryFn: () => listSprints(workspaceId, projectId),
  });
}

// mutation that refreshes the sprints and the tasks in them
function useSprintMutation<TData, TVars>(projectId: string, mutationFn: (vars: TVars) => Promise<TData>) {
  const queryClient = useQueryClient();

  return useMutation<TData, ApiClientError, TVars>({
    mutationFn,
    onSuccess: () => {
      // not awaited: a completed sprint leaves the page, and its dialog must still be there to show the result
      void queryClient.invalidateQueries({ queryKey: sprintsKey(projectId) });
      void queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
    },
  });
}

// create sprint
export function useCreateSprint(workspaceId: string, projectId: string) {
  return useSprintMutation<Sprint, void>(projectId, () => createSprint(workspaceId, projectId));
}

// update sprint
export function useUpdateSprint(workspaceId: string, projectId: string) {
  return useSprintMutation<Sprint, UpdateSprintInput>(projectId, (input) =>
    updateSprint(workspaceId, projectId, input)
  );
}

// start sprint
export function useStartSprint(workspaceId: string, projectId: string) {
  return useSprintMutation<Sprint, StartSprintInput>(projectId, (input) =>
    startSprint(workspaceId, projectId, input)
  );
}

// complete sprint
export function useCompleteSprint(workspaceId: string, projectId: string) {
  return useSprintMutation<Sprint, CompleteSprintInput>(projectId, (input) =>
    completeSprint(workspaceId, projectId, input)
  );
}

// delete sprint
export function useDeleteSprint(workspaceId: string, projectId: string) {
  return useSprintMutation<void, string>(projectId, (sprintId) => deleteSprint(workspaceId, projectId, sprintId));
}
