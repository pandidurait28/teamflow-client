import type { ProjectStatus } from "@/features/project/types";
import type { TaskCard, TaskUser } from "@/features/task/types";

// a task shown outside its board
export interface TaskListItem extends TaskCard {
  project: { projectId: string; name: string; key: string };
  column: { name: string; color: string | null };
  // in the last column of its board
  isDone: boolean;
}

export type MyTasksView = "assigned" | "created" | "done";

export interface SearchResults {
  projects: { projectId: string; name: string }[];
  tasks: TaskListItem[];
}

export interface ActivityEntry {
  id: string;
  // changed task field, or "comment"
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
  user: TaskUser;
  task: { taskId: string; title: string; projectId: string };
}

export interface ProjectProgress {
  projectId: string;
  name: string;
  key: string;
  status: ProjectStatus;
  total: number;
  done: number;
  overdue: number;
  // board columns in order
  columns: { columnId: string; name: string; color: string | null; taskCount: number }[];
  // the first few, memberCount is everyone
  members: TaskUser[];
  memberCount: number;
  // the active one
  sprint: {
    name: string;
    endDate: string | null;
    count: number;
    doneCount: number;
    points: number;
    donePoints: number;
  } | null;
}

export interface WorkspaceSummary {
  counts: { myOpen: number; myOverdue: number; myDueSoon: number; myFinished: number; unassigned: number };
  upNext: TaskListItem[];
  projects: ProjectProgress[];
  activity: ActivityEntry[];
}
