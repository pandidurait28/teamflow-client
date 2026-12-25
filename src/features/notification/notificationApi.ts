import { axiosInstance } from "@/api/axiosInstance";
import type { NotificationPage } from "@/features/notification/types";

// list my notifications
export async function listNotifications(unread: boolean, cursor?: string): Promise<NotificationPage> {
  const response = await axiosInstance.get("/notifications", { params: { unread, cursor } });
  return response.data;
}

// unread count
export async function getUnreadCount(): Promise<number> {
  const response = await axiosInstance.get("/notifications/unread-count");
  return response.data.count;
}

// mark one as read
export async function markRead(notificationId: string): Promise<void> {
  await axiosInstance.post(`/notifications/${notificationId}/read`);
}

// mark all as read
export async function markAllRead(): Promise<void> {
  await axiosInstance.post("/notifications/read-all");
}
