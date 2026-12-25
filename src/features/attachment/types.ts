import type { TaskUser } from "@/features/task/types";

export interface TaskAttachment {
  attachmentId: string;
  kind: "link" | "file";
  url: string;
  name: string;
  // mime type, or "link"
  type: string;
  size: number;
  uploadedBy: TaskUser;
  createdAt: string;
}

export interface AttachmentList {
  // false when the server has no cloudinary keys, then only links work
  uploadsEnabled: boolean;
  items: TaskAttachment[];
}

export interface UploadTicket {
  uploadUrl: string;
  fields: Record<string, string>;
}
