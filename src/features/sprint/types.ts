export type SprintStatus = "PLANNED" | "ACTIVE" | "COMPLETED";

export interface Sprint {
  sprintId: string;
  name: string;
  goal: string | null;
  status: SprintStatus;
  // days, stored as midnight UTC
  startDate: string | null;
  endDate: string | null;
  // saved when the sprint starts
  committedCount: number | null;
  committedPoints: number | null;
  // saved when the sprint is completed
  completedCount: number | null;
  completedPoints: number | null;
  completedAt: string | null;
  createdAt: string;
}
