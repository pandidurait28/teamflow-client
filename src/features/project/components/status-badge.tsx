import { cn } from "@/lib/utils";
import { PROJECT_STATUS_LABEL } from "@/features/project/utils";
import type { ProjectStatus } from "@/features/project/types";

const STATUS_STYLE: Record<ProjectStatus, string> = {
  active: "bg-success/10 text-success",
  on_hold: "bg-warning/10 text-warning",
  completed: "bg-info/10 text-info",
};

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
  archived?: boolean;
}

// archived wins over status
export function ProjectStatusBadge({ status, archived = false }: ProjectStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xs px-1.5 py-0.5 text-xs font-medium",
        archived ? "bg-surface-3 text-ink-muted" : STATUS_STYLE[status]
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {archived ? "Archived" : PROJECT_STATUS_LABEL[status]}
    </span>
  );
}