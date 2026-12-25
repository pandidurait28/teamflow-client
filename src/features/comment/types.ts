import type { TaskUser } from "@/features/task/types";

export interface TaskComment {
  commentId: string;
  // null = starts a thread
  parentCommentId: string | null;
  // mentions are stored as @[Name](userId)
  content: string;
  // null when the comment was deleted but its replies remain
  author: TaskUser | null;
  isDeleted: boolean;
  isEdited: boolean;
  createdAt: string;
}

export interface CommentThread {
  root: TaskComment;
  replies: TaskComment[];
}
