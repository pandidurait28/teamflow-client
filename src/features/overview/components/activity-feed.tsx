import { Link } from "react-router";
import { Avatar } from "@/components/layout/avatar";
import type { ActivityEntry } from "@/features/overview/types";
import { describeChange } from "@/features/task/describe-change";
import { fullName } from "@/features/task/utils";
import { formatRelative } from "@/lib/format";

interface ActivityFeedProps {
  entries: ActivityEntry[];
  base: string;
  currentUserId: string | undefined;
}

// latest changes and comments, a line connects them
export function ActivityFeed({ entries, base, currentUserId }: ActivityFeedProps) {
  return (
    <ol className="p-4">
      {entries.map((entry) => {
        const name = fullName(entry.user);
        const { verb, detail } = describeChange(entry);
        return (
          <li key={entry.id} className="group relative flex gap-3 pb-5 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute top-7 bottom-1 left-3 w-px -translate-x-1/2 bg-hairline group-last:hidden"
            />
            <Avatar name={name} src={entry.user.avatarUrl} />
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm break-words text-ink-muted">
                <span className="font-medium text-ink">{entry.user.userId === currentUserId ? "You" : name}</span>{" "}
                {verb}{" "}
                <Link
                  to={`${base}/projects/${entry.task.projectId}/board?task=${entry.task.taskId}`}
                  className="font-medium text-ink underline-offset-4 outline-none hover:underline focus-visible:underline"
                >
                  {entry.task.title}
                </Link>{" "}
                {detail}
              </p>
              <time dateTime={entry.createdAt} className="mt-0.5 block text-xs text-ink-subtle">
                {formatRelative(entry.createdAt)}
              </time>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
