import { cn } from "@/lib/utils";
import { LabelChip } from "./label-chip";
import type { TaskLabel } from "@/features/task/types";

interface LabelPickerProps {
  labels: TaskLabel[];
  selectedIds: string[];
  disabled?: boolean;
  onChange: (labelIds: string[]) => void;
}

// project labels as chips that switch on and off
export function LabelPicker({ labels, selectedIds, disabled, onChange }: LabelPickerProps) {
  if (labels.length === 0) {
    return <span className="text-xs text-ink-subtle">No labels yet. Add them in project settings.</span>;
  }
  return (
    <div className="flex flex-wrap gap-1.5 py-1">
      {labels.map((label) => {
        const selected = selectedIds.includes(label.labelId);
        return (
          <button
            key={label.labelId}
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() =>
              onChange(
                selected ? selectedIds.filter((id) => id !== label.labelId) : [...selectedIds, label.labelId]
              )
            }
            className={cn(
              "rounded-sm outline-none transition-opacity duration-150 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-primary-focus/50",
              selected ? "ring-1 ring-ink-subtle" : "opacity-60 hover:opacity-100"
            )}
          >
            <LabelChip label={label} />
          </button>
        );
      })}
    </div>
  );
}
