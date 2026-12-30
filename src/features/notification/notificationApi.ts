import { axiosInstance } from "@/api/axiosInstance";
import type { NotificationPage } from "@/features/notification/types";

export async function listNotifications(unread: boolean, cursor?: string): Promise<NotificationPage> {
  const response = await axiosInstance.get("/notifications", { params: { unread, cursor } });
  return response.data;
}

export async function getUnreadCount(): Promise<number> {
  const response = await axiosInstance.get("/notifications/unread-count");
  return response.data.count;
}

export async function markRead(notificationId: string): Promise<void> {
  await axiosInstance.post(`/notifications/${notificationId}/read`);
}

export async function markAllRead(): Promise<void> {
  await axiosInstance.post("/notifications/read-all");
}
