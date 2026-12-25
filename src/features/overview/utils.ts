import type { TaskListItem } from "@/features/overview/types";
import { toDateValue } from "@/lib/date-value";

export interface DueGroup {
  title: string;
  tasks: TaskListItem[];
}

// overdue, today, next 7 days, later, no date. empty groups are left out
export function groupByDue(tasks: TaskListItem[], now = new Date()): DueGroup[] {
  const today = toDateValue(now);
  const week = toDateValue(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7));

  const groups: DueGroup[] = [
    { title: "Overdue", tasks: [] },
    { title: "Today", tasks: [] },
    { title: "Next 7 days", tasks: [] },
    { title: "Later", tasks: [] },
    { title: "No due date", tasks: [] },
  ];
  for (const task of tasks) {
    const due = task.dueDate?.slice(0, 10);
    const index = !due ? 4 : due < today ? 0 : due === today ? 1 : due < week ? 2 : 3;
    groups[index].tasks.push(task);
  }
  return groups.filter((g) => g.tasks.length > 0);
}
