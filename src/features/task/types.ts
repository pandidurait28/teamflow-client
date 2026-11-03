export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface TaskUser {
  userId: string;
  firstName: string;
  lastName: string | null;
  avatarUrl: string | null;
}

export interface TaskLabel {
  labelId: string;
  name: string;
  color: string;
}

// what the board needs for a card
export interface TaskCard {
  taskId: string;
  columnId: string;
  title: string;
  priority: TaskPriority;
  dueDate: string | null;
  position: number;
  assignee: TaskUser | null;
  labels: TaskLabel[];
}

export interface TaskDetail extends TaskCard {
  projectId: string;
  description: string | null;
  createdBy: TaskUser;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilters {
  // "" = anyone, "unassigned", or a user id
  assignee: string;
  // "" = any
  priority: TaskPriority | "";
}