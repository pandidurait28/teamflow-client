import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Sprint } from "@/features/sprint/types";
import { sprintDates } from "@/features/sprint/utils";

// "11 of 18", what got done out of what was planned at the start
const result = (done: number | null, planned: number | null) => `${done ?? 0} of ${planned ?? 0}`;

// past sprints, newest first
export function CompletedSprints({ sprints }: { sprints: Sprint[] }) {
  const [open, setOpen] = useState(false);
  if (sprints.length === 0) return null;

  return (
    <section aria-label="Completed sprints" className="flex flex-col gap-2 px-3">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex h-8 items-center gap-1.5 rounded-xs text-sm font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-primary-focus/50"
        >
          <ChevronDown
            aria-hidden="true"
            className={cn("size-4 text-ink-subtle transition-transform duration-150", !open && "-rotate-90")}
            strokeWidth={1.5}
          />
          Completed sprints
          <span className="text-xs font-normal tabular-nums text-ink-subtle">{sprints.length}</span>
        </button>
      </h2>
      {open && (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[36rem] table-fixed text-sm">
            <thead>
              <tr className="h-8 border-b border-hairline text-left text-xs text-ink-muted">
                <th className="pr-3 font-medium">Sprint</th>
                <th className="w-48 px-3 font-medium">Dates</th>
                <th className="w-32 px-3 text-right font-medium">Tickets done</th>
                <th className="w-32 pl-3 text-right font-medium">Points done</th>
              </tr>
            </thead>
            <tbody>
              {sprints.map((sprint) => (
                <tr key={sprint.sprintId} className="h-10 border-b border-hairline text-ink-muted">
                  <td className="truncate pr-3 font-medium text-ink">{sprint.name}</td>
                  <td className="truncate px-3">{sprintDates(sprint)}</td>
                  <td className="px-3 text-right tabular-nums">{result(sprint.completedCount, sprint.committedCount)}</td>
                  <td className="pl-3 text-right tabular-nums">{result(sprint.completedPoints, sprint.committedPoints)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
