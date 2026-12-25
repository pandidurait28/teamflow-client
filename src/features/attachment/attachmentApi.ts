import axios from "axios";
import { ApiClientError, axiosInstance } from "@/api/axiosInstance";
import type { AttachmentList, TaskAttachment, UploadTicket } from "@/features/attachment/types";
import { taskPath, type TaskRef } from "@/features/task/taskApi";

const base = (ref: TaskRef) => `${taskPath(ref)}/attachments`;

// list attachments
export async function listAttachments(ref: TaskRef): Promise<AttachmentList> {
  const response = await axiosInstance.get(base(ref));
  return response.data;
}

// attach a pasted link
export async function addLink(ref: TaskRef, input: { url: string; name?: string }): Promise<TaskAttachment> {
  const response = await axiosInstance.post(base(ref), { kind: "link", ...input });
  return response.data;
}

// ask our api for a signature, upload straight to cloudinary, then save the result on the task
export async function uploadFile(ref: TaskRef, file: File): Promise<TaskAttachment> {
  const ticket: UploadTicket = (await axiosInstance.post(`${base(ref)}/upload-ticket`)).data;

  const form = new FormData();
  for (const [key, value] of Object.entries(ticket.fields)) form.append(key, value);
  form.append("file", file);

  // plain axios on purpose, our access token must not go to cloudinary
  const upload = await axios.post<{ secure_url: string }>(ticket.uploadUrl, form).catch(() => {
    throw new ApiClientError(0, "UPLOAD_FAILED", "The file host rejected the upload. Try again, or paste a link.");
  });

  const response = await axiosInstance.post(base(ref), {
    kind: "file",
    url: upload.data.secure_url,
    name: file.name.slice(-255),
    type: file.type,
    size: file.size,
  });
  return response.data;
}

// delete attachment
export async function deleteAttachment(ref: TaskRef, attachmentId: string): Promise<void> {
  await axiosInstance.delete(`${base(ref)}/${attachmentId}`);
}
