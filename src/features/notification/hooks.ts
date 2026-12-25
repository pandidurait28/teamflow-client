import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUnreadCount, listNotifications, markAllRead, markRead } from "@/features/notification/notificationApi";
import type { ApiClientError } from "@/api/axiosInstance";

const POLL_MS = 30_000;

export const notificationKeys = {
  all: ["notifications"] as const,
  count: ["notifications", "count"] as const,
  list: (unread: boolean) => ["notifications", "list", unread] as const,
};

// the bell polls this
export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.count,
    queryFn: getUnreadCount,
    refetchInterval: POLL_MS,
    staleTime: 0,
  });
}

export function useNotifications(unread: boolean) {
  return useInfiniteQuery({
    queryKey: notificationKeys.list(unread),
    queryFn: ({ pageParam }) => listNotifications(unread, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    // always fresh when the bell opens
    staleTime: 0,
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiClientError, string>({
    mutationFn: markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiClientError, void>({
    mutationFn: markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}
