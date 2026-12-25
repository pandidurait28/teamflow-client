export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type TaskType = "EPIC" | "STORY" | "TASK" | "BUG";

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
  // project key + number, e.g. CP-12
  key: string;
  type: TaskType;
  epic: { taskId: string; key: string; title: string } | null;
  title: string;
  priority: TaskPriority;
  dueDate: string | null;
  position: number;
  // order inside its sprint or the backlog
  backlogPosition: number;
  storyPoints: number | null;
  // null = backlog
  sprint: { sprintId: string; name: string } | null;
  assignee: TaskUser | null;
  labels: TaskLabel[];
  commentCount: number;
  attachmentCount: number;
  checklistTotal: number;
  checklistDone: number;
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
  type: TaskType | "";
  // "" = any, "none" = without an epic, or the task id of an epic
  epic: string;
  // "" = any, "none" = without a sprint, or a sprint id
  sprint: string;
  // part of the title or number
  query: string;
}

export interface TaskHistoryEntry {
  taskHistoryId: string;
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
  changedBy: TaskUser;
}