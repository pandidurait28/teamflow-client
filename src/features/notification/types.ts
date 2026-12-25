export type NotificationType =
  | "TASK_ASSIGNED"
  | "COMMENT_ADDED"
  | "MENTIONED"
  | "DEADLINE_NEAR"
  | "PROJECT_INVITE";

export interface AppNotification {
  notificationId: string;
  type: NotificationType;
  message: string;
  // path inside the app
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPage {
  items: AppNotification[];
  nextCursor: string | null;
}
