import { useState } from "react";
import { useNavigate } from "react-router";
import { AtSign, Bell, CalendarClock, FolderPlus, MessageSquare, UserPlus, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useMarkAllRead, useMarkRead, useNotifications, useUnreadCount } from "@/features/notification/hooks";
import type { AppNotification, NotificationType } from "@/features/notification/types";
import { formatRelative } from "@/lib/format";
import { toastError } from "@/lib/toast-error";

const ICONS: Record<NotificationType, LucideIcon> = {
  TASK_ASSIGNED: UserPlus,
  COMMENT_ADDED: MessageSquare,
  MENTIONED: AtSign,
  DEADLINE_NEAR: CalendarClock,
  PROJECT_INVITE: FolderPlus,
};

const FILTERS = [
  { unread: false, label: "All" },
  { unread: true, label: "Unread" },
];

function NotificationRow({ notification, onOpen }: { notification: AppNotification; onOpen: () => void }) {
  const Icon = ICONS[notification.type] ?? Bell;

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-start gap-3 px-4 py-3 text-left outline-none transition-colors duration-150 hover:bg-surface-2 focus-visible:bg-surface-2"
      >
        <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-muted" strokeWidth={1.5} />
        <span className="min-w-0 flex-1">
          <span
            className={cn("block text-sm break-words", notification.isRead ? "text-ink-muted" : "font-medium text-ink")}
          >
            {notification.message}
          </span>
          <span className="mt-0.5 block text-xs text-ink-subtle">{formatRelative(notification.createdAt)}</span>
        </span>
        {!notification.isRead && (
          <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
            <span className="sr-only">Unread</span>
          </span>
        )}
      </button>
    </li>
  );
}

function NotificationList({ unread, onClose }: { unread: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useNotifications(unread);
  const markRead = useMarkRead();

  const open = (notification: AppNotification) => {
    if (!notification.isRead) markRead.mutate(notification.notificationId);
    onClose();
    if (notification.link) navigate(notification.link);
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center px-4 py-10 text-center">
        <p className="text-sm text-ink-muted">Couldn't load notifications.</p>
        <Button className="mt-3" size="sm" variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (isPending) {
    return (
      <div className="flex flex-col gap-5 px-4 py-4">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        ))}
      </div>
    );
  }

  const items = data.pages.flatMap((page) => page.items);
  if (items.length === 0) {
    return (
      <div className="px-4 py-10 text-center">
        <p className="text-sm font-medium text-ink">{unread ? "Nothing unread" : "No notifications yet"}</p>
        <p className="mt-1 text-xs text-ink-muted">You hear about assignments, mentions and comments here.</p>
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y divide-hairline">
        {items.map((notification) => (
          <NotificationRow
            key={notification.notificationId}
            notification={notification}
            onOpen={() => open(notification)}
          />
        ))}
      </ul>
      {hasNextPage && (
        <div className="flex justify-center border-t border-hairline p-2">
          <Button size="sm" variant="ghost" loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
            Show older
          </Button>
        </div>
      )}
    </>
  );
}

// bell in the sidebar, covers every workspace of the user
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const { data: count = 0 } = useUnreadCount();
  const markAllRead = useMarkAllRead();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="hover:bg-surface-3/50"
          aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
          title="Notifications"
        >
          <Bell className="size-4 text-ink-muted" strokeWidth={1.5} />
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold tabular-nums text-white ring-2 ring-canvas"
            >
              {count > 9 ? "9+" : count}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-96 max-w-[calc(100vw-2rem)] overflow-hidden p-0" collisionPadding={16}>
        <header className="flex h-12 items-center justify-between border-b border-hairline pr-2 pl-4">
          <h2 className="text-sm font-medium text-ink">Notifications</h2>
          <Button
            size="sm"
            variant="ghost"
            disabled={count === 0}
            loading={markAllRead.isPending}
            onClick={() =>
              markAllRead.mutate(undefined, { onError: toastError("Couldn't mark notifications as read") })
            }
          >
            Mark all as read
          </Button>
        </header>
        <div className="flex h-10 items-center gap-1 border-b border-hairline px-3">
          {FILTERS.map((filter) => (
            <button
              key={filter.label}
              type="button"
              aria-pressed={unread === filter.unread}
              onClick={() => setUnread(filter.unread)}
              className={cn(
                "h-7 rounded-md px-2.5 text-xs outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-focus/50",
                unread === filter.unread
                  ? "bg-surface-2 font-medium text-ink"
                  : "text-ink-muted hover:bg-surface-2 hover:text-ink"
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="relative max-h-96 overflow-y-auto">
          <NotificationList unread={unread} onClose={() => setOpen(false)} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
