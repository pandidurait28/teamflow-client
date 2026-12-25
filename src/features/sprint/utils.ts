import type { Sprint } from "@/features/sprint/types";
import type { TaskCard } from "@/features/task/types";
import { daysUntil, formatDueDate } from "@/lib/format";

// key of the tickets without a sprint
export const BACKLOG = "backlog";

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

// active first, then planned ones in the order they were created
export function openSprints(sprints: Sprint[]): Sprint[] {
  return sprints
    .filter((s) => s.status !== "COMPLETED")
    .sort((a, b) => Number(b.status === "ACTIVE") - Number(a.status === "ACTIVE"));
}

// ordered task ids of every open sprint and the backlog
export function groupBySprint(
  tasks: TaskCard[],
  open: Sprint[],
  doneId: string | undefined
): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const sprint of open) groups[sprint.sprintId] = [];
  groups[BACKLOG] = [];

  const sorted = [...tasks].sort((a, b) => a.backlogPosition - b.backlogPosition);
  for (const task of sorted) {
    // epics aren't planned themselves, their tickets are
    if (task.type === "EPIC") continue;
    const group = task.sprint && groups[task.sprint.sprintId];
    if (group) group.push(task.taskId);
    // finished work without an open sprint is not waiting for anything
    else if (task.columnId !== doneId) groups[BACKLOG].push(task.taskId);
  }
  return groups;
}

export interface SprintStats {
  count: number;
  doneCount: number;
  points: number;
  donePoints: number;
  unestimated: number;
}

export function sprintStats(tasks: TaskCard[], doneId: string | undefined): SprintStats {
  const stats: SprintStats = { count: 0, doneCount: 0, points: 0, donePoints: 0, unestimated: 0 };
  for (const { columnId, storyPoints } of tasks) {
    const isDone = columnId === doneId;
    stats.count += 1;
    stats.points += storyPoints ?? 0;
    if (storyPoints === null) stats.unestimated += 1;
    if (isDone) {
      stats.doneCount += 1;
      stats.donePoints += storyPoints ?? 0;
    }
  }
  return stats;
}

// "Dec 20 to Jan 3"
export function sprintDates({ startDate, endDate }: Pick<Sprint, "startDate" | "endDate">): string | null {
  if (!startDate || !endDate) return null;
  return `${formatDueDate(startDate)} to ${formatDueDate(endDate)}`;
}

// "6 days left", "Ends today", "2 days over"
export function timeLeft(endDate: string): { text: string; isOver: boolean } {
  const days = daysUntil(endDate);
  if (days === 0) return { text: "Ends today", isOver: false };
  return days > 0
    ? { text: `${plural(days, "day")} left`, isOver: false }
    : { text: `${plural(-days, "day")} over`, isOver: true };
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}
