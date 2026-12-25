import { Bookmark, Bug, SquareCheckBig, Zap, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TaskType } from "@/features/task/types";
import { TYPE_LABEL } from "@/features/task/utils";

const TYPE_ICON: Record<TaskType, { icon: LucideIcon; className: string }> = {
  EPIC: { icon: Zap, className: "text-primary" },
  STORY: { icon: Bookmark, className: "text-success" },
  TASK: { icon: SquareCheckBig, className: "text-info" },
  BUG: { icon: Bug, className: "text-danger" },
};

export function TicketTypeIcon({ type, className }: { type: TaskType; className?: string }) {
  const { icon: Icon, className: color } = TYPE_ICON[type];
  return (
    <span title={TYPE_LABEL[type]} className="inline-flex shrink-0">
      <Icon aria-hidden="true" className={cn("size-3.5", color, className)} strokeWidth={2} />
      <span className="sr-only">{TYPE_LABEL[type]}</span>
    </span>
  );
}

// type icon + number, e.g. CP-12
export function TicketKey({ type, ticketKey, className }: { type: TaskType; ticketKey: string; className?: string }) {
  return (
    <span className={cn("flex shrink-0 items-center gap-1.5 text-xs tabular-nums text-ink-subtle", className)}>
      <TicketTypeIcon type={type} />
      {ticketKey}
    </span>
  );
}
