import { useQuery } from "@tanstack/react-query";
import { createComment, deleteComment, listComments, updateComment, type CreateCommentInput } from "@/features/comment/commentApi";
import type { TaskComment } from "@/features/comment/types";
import { taskKeys, useTaskPartMutation } from "@/features/task/hooks";
import type { TaskRef } from "@/features/task/taskApi";

// refetches while the task is open, so a conversation stays current
const REFRESH_MS = 20_000;

export function useComments(ref: TaskRef) {
  return useQuery({
    queryKey: taskKeys.comments(ref.projectId, ref.taskId),
    queryFn: () => listComments(ref),
    refetchInterval: REFRESH_MS,
  });
}

export function useCreateComment(ref: TaskRef) {
  return useTaskPartMutation<TaskComment, CreateCommentInput>(ref, "comments", (input) => createComment(ref, input));
}

export function useUpdateComment(ref: TaskRef) {
  return useTaskPartMutation<TaskComment, { commentId: string; content: string }>(
    ref,
    "comments",
    ({ commentId, content }) => updateComment(ref, commentId, content)
  );
}

export function useDeleteComment(ref: TaskRef) {
  return useTaskPartMutation<void, string>(ref, "comments", (commentId) => deleteComment(ref, commentId));
}
