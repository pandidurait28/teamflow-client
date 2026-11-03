import type { TaskLabel } from "@/features/task/types";

// neutral chip, only the dot carries the label color
export function LabelChip({ label }: { label: Pick<TaskLabel, "name" | "color"> }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-sm bg-surface-3 px-1.5 py-0.5 text-xs text-ink-muted">
      <span
        aria-hidden="true"
        className="size-1.5 shrink-0 rounded-full bg-ink-subtle"
        style={{ backgroundColor: label.color }}
      />
      <span className="truncate">{label.name}</span>
    </span>
  );
}