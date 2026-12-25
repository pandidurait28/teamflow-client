import { DoneProgress } from "@/components/ui/done-progress";
import type { EpicProgress } from "@/features/task/utils";

// how many tickets of an epic are done
export function EpicProgressBar({ progress, className }: { progress: EpicProgress; className?: string }) {
  return <DoneProgress {...progress} unit="tickets" className={className} />;
}
