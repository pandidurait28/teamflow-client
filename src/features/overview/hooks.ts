import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getSummary, listMyTasks, searchWorkspace } from "@/features/overview/overviewApi";
import type { MyTasksView } from "@/features/overview/types";
import { toDateValue } from "@/lib/date-value";

// task and project changes invalidate "all"
export const overviewKeys = {
  all: (workspaceId: string) => ["overview", workspaceId] as const,
  myTasks: (workspaceId: string, view: MyTasksView) => ["overview", workspaceId, "my-tasks", view] as const,
  summary: (workspaceId: string, today: string) => ["overview", workspaceId, "summary", today] as const,
  search: (workspaceId: string, q: string) => ["overview", workspaceId, "search", q] as const,
};

export function useMyTasks(workspaceId: string, view: MyTasksView) {
  return useQuery({
    queryKey: overviewKeys.myTasks(workspaceId, view),
    queryFn: () => listMyTasks(workspaceId, view),
  });
}

export function useSummary(workspaceId: string) {
  const today = toDateValue(new Date());
  return useQuery({
    queryKey: overviewKeys.summary(workspaceId, today),
    queryFn: () => getSummary(workspaceId, today),
  });
}

// pass a debounced text
export function useWorkspaceSearch(workspaceId: string, q: string) {
  return useQuery({
    queryKey: overviewKeys.search(workspaceId, q),
    queryFn: () => searchWorkspace(workspaceId, q),
    enabled: q.length > 0,
    placeholderData: keepPreviousData,
  });
}
