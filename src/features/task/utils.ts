import type { BoardColumn } from "@/features/project/types";
import type { TaskCard, TaskFilters, TaskPriority, TaskType } from "@/features/task/types";

export const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const TYPE_OPTIONS: { value: TaskType; label: string }[] = [
  { value: "TASK", label: "Task" },
  { value: "BUG", label: "Bug" },
  { value: "STORY", label: "Story" },
  { value: "EPIC", label: "Epic" },
];

export const TYPE_LABEL: Record<TaskType, string> = {
  TASK: "Task",
  BUG: "Bug",
  STORY: "Story",
  EPIC: "Epic",
};

export const fullName = (u: { firstName: string; lastName: string | null }) =>
  [u.firstName, u.lastName].filter(Boolean).join(" ");

// ordered task ids for every column
export function groupByColumn(tasks: TaskCard[], columns: BoardColumn[]): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const column of columns) groups[column.columnId] = [];

  const sorted = [...tasks].sort((a, b) => a.position - b.position);
  for (const task of sorted) groups[task.columnId]?.push(task.taskId);
  return groups;
}

// work is done when it reaches the last column, the server counts it the same way
export function doneColumnId(columns: BoardColumn[]): string | undefined {
  return columns.length > 1 ? columns[columns.length - 1].columnId : undefined;
}

const POINTS = [1, 2, 3, 5, 8, 13, 21];

// the usual estimates, plus the current one if it is something else
export function pointOptions(current: number | null): number[] {
  if (current === null || POINTS.includes(current)) return POINTS;
  return [...POINTS, current].sort((a, b) => a - b);
}

export interface EpicProgress {
  done: number;
  total: number;
}

// done and total tickets of every epic that has some
export function epicProgress(tasks: TaskCard[], doneId: string | undefined): Map<string, EpicProgress> {
  const progress = new Map<string, EpicProgress>();
  for (const { epic, columnId } of tasks) {
    if (!epic) continue;
    const current = progress.get(epic.taskId) ?? { done: 0, total: 0 };
    progress.set(epic.taskId, {
      done: current.done + (columnId === doneId ? 1 : 0),
      total: current.total + 1,
    });
  }
  return progress;
}

// same result the server gives after a move, used for the instant update
export function applyMove(tasks: TaskCard[], taskId: string, columnId: string, index: number): TaskCard[] {
  const moved = tasks.find((t) => t.taskId === taskId);
  if (!moved) return tasks;

  const sorted = [...tasks].sort((a, b) => a.position - b.position);
  const source = sorted.filter((t) => t.columnId === moved.columnId && t.taskId !== taskId);
  const target = columnId === moved.columnId ? source : sorted.filter((t) => t.columnId === columnId);

  const at = Math.max(0, Math.min(index, target.length));
  const nextTarget = [...target.slice(0, at), { ...moved, columnId }, ...target.slice(at)];

  const updated = new Map<string, TaskCard>();
  nextTarget.forEach((t, position) => updated.set(t.taskId, { ...t, position }));
  if (columnId !== moved.columnId) {
    source.forEach((t, position) => updated.set(t.taskId, { ...t, position }));
  }

  return tasks.map((t) => updated.get(t.taskId) ?? t);
}

// same result the server gives after planning a task, used for the instant update
export function applyPlan(
  tasks: TaskCard[],
  { taskId, sprint, beforeTaskId }: { taskId: string; sprint: TaskCard["sprint"]; beforeTaskId: string | null }
): TaskCard[] {
  const moved = tasks.find((t) => t.taskId === taskId);
  if (!moved) return tasks;

  const group = tasks
    .filter((t) => t.taskId !== taskId && t.sprint?.sprintId === sprint?.sprintId)
    .sort((a, b) => a.backlogPosition - b.backlogPosition);
  const before = group.findIndex((t) => t.taskId === beforeTaskId);
  group.splice(before === -1 ? group.length : before, 0, { ...moved, sprint });

  const updated = new Map(group.map((t, backlogPosition) => [t.taskId, { ...t, backlogPosition }]));
  return tasks.map((t) => updated.get(t.taskId) ?? t);
}

// board index of a task dropped into a column that shows only some of its tasks
export function boardIndex(tasks: TaskCard[], taskId: string, columnId: string, visibleIds: string[]): number {
  const all = tasks
    .filter((t) => t.columnId === columnId && t.taskId !== taskId)
    .sort((a, b) => a.position - b.position)
    .map((t) => t.taskId);
  const at = visibleIds.indexOf(taskId);
  const next = visibleIds[at + 1];
  if (next) return all.indexOf(next);
  const previous = visibleIds[at - 1];
  return previous ? all.indexOf(previous) + 1 : all.length;
}

export const NO_FILTERS: TaskFilters = {
  assignee: "",
  priority: "",
  type: "",
  epic: "",
  sprint: "",
  query: "",
};

export function matchesFilters(task: TaskCard, filters: TaskFilters): boolean {
  const query = filters.query.trim().toLowerCase();
  if (query && !`${task.key} ${task.title}`.toLowerCase().includes(query)) return false;
  if (filters.type && task.type !== filters.type) return false;
  if (filters.epic === "none" && task.epic) return false;
  if (filters.epic && filters.epic !== "none" && task.epic?.taskId !== filters.epic) return false;
  if (filters.sprint === "none" && task.sprint) return false;
  if (filters.sprint && filters.sprint !== "none" && task.sprint?.sprintId !== filters.sprint) return false;
  if (filters.priority && task.priority !== filters.priority) return false;
  if (filters.assignee === "unassigned") return task.assignee === null;
  if (filters.assignee && task.assignee?.userId !== filters.assignee) return false;
  return true;
}

export function hasActiveFilters(filters: TaskFilters): boolean {
  const { query, ...choices } = filters;
  return query.trim() !== "" || Object.values(choices).some((value) => value !== "");
}