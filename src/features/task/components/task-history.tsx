import { Avatar } from "@/components/layout/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { describeChange } from "@/features/task/describe-change";
import { useTaskHistory } from "@/features/task/hooks";
import type { TaskDetail, TaskHistoryEntry } from "@/features/task/types";
import type { TaskRef } from "@/features/task/taskApi";
import { fullName } from "@/features/task/utils";
import { formatRelative } from "@/lib/format";

function HistoryRow({ entry }: { entry: TaskHistoryEntry }) {
  const { verb, detail } = describeChange(entry);
  const name = fullName(entry.changedBy);

  return (
    <li className="flex gap-3 py-2">
      <Avatar name={name} src={entry.changedBy.avatarUrl} />
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm break-words text-ink-muted">
          <span className="font-medium text-ink">{name}</span> {verb} this task {detail}
        </p>
        <time dateTime={entry.createdAt} title={new Date(entry.createdAt).toLocaleString()} className="text-xs text-ink-subtle">
          {formatRelative(entry.createdAt)}
        </time>
      </div>
    </li>
  );
}

// everything that changed on a task, newest first
export function TaskHistory({ taskRef, task }: { taskRef: TaskRef; task: TaskDetail }) {
  const { data: history, isPending, isError, refetch } = useTaskHistory(taskRef);

  if (isError) {
    return (
      <div className="flex items-center gap-3">
        <p className="text-sm text-ink-muted">Couldn't load the history.</p>
        <Button size="sm" variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (isPending) {
    return (
      <div className="flex flex-col gap-4 py-2">
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    );
  }

  // creation isn't a stored change, the task itself knows it
  const created: TaskHistoryEntry = {
    taskHistoryId: "created",
    fieldName: "created",
    oldValue: null,
    newValue: null,
    createdAt: task.createdAt,
    changedBy: task.createdBy,
  };

  return (
    <ol className="flex flex-col">
      {[...history, created].map((entry) => (
        <HistoryRow key={entry.taskHistoryId} entry={entry} />
      ))}
    </ol>
  );
}
