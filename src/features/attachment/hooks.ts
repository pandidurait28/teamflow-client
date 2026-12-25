import { useQuery } from "@tanstack/react-query";
import { addLink, deleteAttachment, listAttachments, uploadFile } from "@/features/attachment/attachmentApi";
import type { TaskAttachment } from "@/features/attachment/types";
import { taskKeys, useTaskPartMutation } from "@/features/task/hooks";
import type { TaskRef } from "@/features/task/taskApi";

export function useAttachments(ref: TaskRef) {
  return useQuery({
    queryKey: taskKeys.attachments(ref.projectId, ref.taskId),
    queryFn: () => listAttachments(ref),
  });
}

export function useAddLink(ref: TaskRef) {
  return useTaskPartMutation<TaskAttachment, { url: string; name?: string }>(ref, "attachments", (input) =>
    addLink(ref, input)
  );
}

export function useUploadFile(ref: TaskRef) {
  return useTaskPartMutation<TaskAttachment, File>(ref, "attachments", (file) => uploadFile(ref, file));
}

export function useDeleteAttachment(ref: TaskRef) {
  return useTaskPartMutation<void, string>(ref, "attachments", (id) => deleteAttachment(ref, id));
}
