import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DoneProgress } from "@/components/ui/done-progress";
import { CompleteSprintDialog } from "./complete-sprint-dialog";
import type { ProjectDetail } from "@/features/project/types";
import { P } from "@/features/rbac/permissions";
import { useCan } from "@/features/rbac/useCan";
import type { Sprint } from "@/features/sprint/types";
import { sprintDates, timeLeft, type SprintStats } from "@/features/sprint/utils";

interface SprintBarProps {
  project: ProjectDetail;
  sprint: Sprint;
  stats: SprintStats;
  planned: Sprint[];
  // the board shows every ticket instead of the sprint
  showAll: boolean;
  onShowAllChange: (showAll: boolean) => void;
}

// active sprint above the board: time left, progress and the switch to all tickets
export function SprintBar({ project, sprint, stats, planned, showAll, onShowAllChange }: SprintBarProps) {
  const can = useCan();
  const [completeOpen, setCompleteOpen] = useState(false);
  const left = sprint.endDate ? timeLeft(sprint.endDate) : null;

  return (
    <section
      aria-label="Active sprint"
      className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2 border-b border-hairline px-6 py-2"
    >
      <h2 className="text-sm font-medium text-ink">{sprint.name}</h2>
      {left && (
        <span title={sprintDates(sprint) ?? undefined} className={cn("text-xs", left.isOver ? "text-danger" : "text-ink-muted")}>
          {left.text}
        </span>
      )}
      {/* without estimates the tickets are counted instead */}
      {stats.points > 0 ? (
        <DoneProgress done={stats.donePoints} total={stats.points} unit="points" showUnit className="w-48" />
      ) : (
        <DoneProgress done={stats.doneCount} total={stats.count} unit="tickets" showUnit className="w-48" />
      )}
      {sprint.goal && (
        <p title={sprint.goal} className="min-w-0 flex-1 basis-40 truncate text-xs text-ink-muted">
          {sprint.goal}
        </p>
      )}

      <div className="ml-auto flex items-center gap-2">
        <div role="group" aria-label="Tickets on the board" className="flex items-center gap-1">
          {[
            { label: "This sprint", value: false },
            { label: "All tickets", value: true },
          ].map(({ label, value }) => (
            <button
              key={label}
              type="button"
              aria-pressed={showAll === value}
              onClick={() => onShowAllChange(value)}
              className={cn(
                "h-7 rounded-md px-2.5 text-xs outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50 pointer-coarse:h-10",
                showAll === value
                  ? "bg-surface-2 font-medium text-ink"
                  : "text-ink-muted hover:bg-surface-2 hover:text-ink"
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {can(P.sprintManage) && (
          <Button size="sm" variant="outline" onClick={() => setCompleteOpen(true)}>
            Complete sprint
          </Button>
        )}
      </div>

      <CompleteSprintDialog
        open={completeOpen}
        project={project}
        sprint={sprint}
        stats={stats}
        planned={planned}
        onClose={() => setCompleteOpen(false)}
      />
    </section>
  );
}
