import type { BoardColumn } from "@/features/project/types";
import type { TaskCard, TaskFilters, TaskPriority } from "@/features/task/types";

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

export function matchesFilters(task: TaskCard, filters: TaskFilters): boolean {
  if (filters.priority && task.priority !== filters.priority) return false;
  if (filters.assignee === "unassigned") return task.assignee === null;
  if (filters.assignee && task.assignee?.userId !== filters.assignee) return false;
  return true;
}

export function hasActiveFilters(filters: TaskFilters): boolean {
  return filters.assignee !== "" || filters.priority !== "";
}