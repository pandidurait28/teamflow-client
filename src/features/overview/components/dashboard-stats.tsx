import { Link } from "react-router";
import { CalendarClock, CircleCheckBig, TriangleAlert, UserRoundX, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { WorkspaceSummary } from "@/features/overview/types";
import { plural } from "@/features/sprint/utils";
import { daysUntil, formatDueDate } from "@/lib/format";

interface Stat {
  label: string;
  value: number;
  // what the number means today
  note: string;
  icon: LucideIcon;
  tone?: string;
  to?: string;
}

// one strip of numbers, not four cards
export function DashboardStats({ summary, base }: { summary: WorkspaceSummary; base: string }) {
  const { counts, upNext } = summary;
  // up next is sorted by due date, so the first one is the oldest
  const oldest = upNext[0]?.dueDate;
  const next = upNext.find((t) => t.dueDate && daysUntil(t.dueDate) >= 0)?.dueDate;
  const myTasks = `${base}/my-tasks`;

  const stats: Stat[] = [
    {
      label: "Assigned to me",
      value: counts.myOpen,
      note: counts.myFinished > 0 ? `${counts.myFinished} finished in the last 7 days` : "Open tasks",
      icon: CircleCheckBig,
      to: myTasks,
    },
    {
      label: "Overdue",
      value: counts.myOverdue,
      note:
        counts.myOverdue > 0 && oldest ? `Oldest is ${plural(-daysUntil(oldest), "day")} late` : "Nothing is late",
      icon: TriangleAlert,
      tone: counts.myOverdue > 0 ? "text-danger" : undefined,
      to: myTasks,
    },
    {
      label: "Due in 7 days",
      value: counts.myDueSoon,
      note: next ? `Next is ${daysUntil(next) === 0 ? "today" : formatDueDate(next)}` : "Nothing coming up",
      icon: CalendarClock,
      tone: counts.myDueSoon > 0 ? "text-warning" : undefined,
      to: myTasks,
    },
    {
      label: "Unassigned",
      value: counts.unassigned,
      note: counts.unassigned > 0 ? "Waiting for an owner" : "Every task has an owner",
      icon: UserRoundX,
    },
  ];

  return (
    <ul
      aria-label="My numbers"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-hairline bg-hairline lg:grid-cols-4"
    >
      {stats.map(({ label, value, note, icon: Icon, tone, to }) => {
        const content = (
          <>
            <span className="flex items-center gap-2 text-sm text-ink-muted">
              <Icon aria-hidden="true" className={cn("size-4 shrink-0", tone ?? "text-ink-subtle")} strokeWidth={1.75} />
              {label}
            </span>
            <span
              className={cn(
                "mt-3 block text-2xl font-medium tabular-nums",
                tone === "text-danger" ? tone : value === 0 ? "text-ink-subtle" : "text-ink"
              )}
            >
              {value}
            </span>
            <span className="mt-1 block text-xs text-ink-muted">{note}</span>
          </>
        );
        return (
          <li key={label} className="bg-surface-1">
            {to ? (
              <Link
                to={to}
                className="block h-full p-4 outline-none transition-colors duration-150 hover:bg-surface-2 focus-visible:bg-surface-2"
              >
                {content}
              </Link>
            ) : (
              <div className="p-4">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
