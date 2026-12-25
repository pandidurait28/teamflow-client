import { axiosInstance } from "@/api/axiosInstance";
import type { TaskComment } from "@/features/comment/types";
import { taskPath, type TaskRef } from "@/features/task/taskApi";

export interface CreateCommentInput {
  content: string;
  parentCommentId?: string;
}

// list comments
export async function listComments(ref: TaskRef): Promise<TaskComment[]> {
  const response = await axiosInstance.get(`${taskPath(ref)}/comments`);
  return response.data;
}

// create comment
export async function createComment(ref: TaskRef, input: CreateCommentInput): Promise<TaskComment> {
  const response = await axiosInstance.post(`${taskPath(ref)}/comments`, input);
  return response.data;
}

// update comment
export async function updateComment(ref: TaskRef, commentId: string, content: string): Promise<TaskComment> {
  const response = await axiosInstance.patch(`${taskPath(ref)}/comments/${commentId}`, { content });
  return response.data;
}

// delete comment
export async function deleteComment(ref: TaskRef, commentId: string): Promise<void> {
  await axiosInstance.delete(`${taskPath(ref)}/comments/${commentId}`);
}
