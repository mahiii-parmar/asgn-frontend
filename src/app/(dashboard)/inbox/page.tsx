"use client";

import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/empty-state";
import { useNotificationActions, useNotifications, useUnreadCount } from "@/hooks/use-notifications";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { Notification } from "@/types";

const TABS: { value: string; label: string; type?: Notification["type"] }[] = [
  { value: "all", label: "All" },
  { value: "mentions", label: "Mentions", type: "mention" },
  { value: "updates", label: "Task Updates", type: "task_update" },
  { value: "reminders", label: "Reminders", type: "reminder" },
];

function NotificationList({ type }: { type?: Notification["type"] }) {
  const query = useNotifications(type);
  const { markAsRead, dismiss } = useNotificationActions();

  if (query.isPending) return <ListSkeleton count={4} />;
  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;

  const items = query.data.pages.flatMap((p) => p.data);
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Bell}
        title="You're all caught up! 🎉"
        description="No notifications to show. Check back later for updates."
      />
    );
  }

  return (
    <div className="space-y-2">
      {items.map((n) => (
        <div
          key={n.id}
          className={cn(
            "flex items-start gap-4 rounded-xl border p-4 transition-colors",
            n.read
              ? "border-slate-100 bg-white dark:border-slate-700 dark:bg-slate-800"
              : "border-indigo-100 bg-indigo-50/50 dark:border-indigo-900/30 dark:bg-indigo-900/10"
          )}
        >
          {n.actor ? (
            <Avatar name={n.actor.name} src={n.actor.avatar ?? undefined} size="sm" />
          ) : (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm">
              {n.actor && <span className="font-medium">{n.actor.name} </span>}
              {n.message}{" "}
              {n.taskTitle && n.taskId && (
                <Link href={`/tasks?task=${n.taskId}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                  {n.taskTitle}
                </Link>
              )}
            </p>
            {n.body && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{n.body}</p>}
            <p className="text-xs text-muted-foreground mt-1">
              {formatRelativeTime(new Date(n.createdAt))}
            </p>
          </div>
          <div className="flex gap-1 shrink-0">
            {!n.read && (
              <Button variant="ghost" size="sm" onClick={() => markAsRead.mutate(n.id)}>
                Mark read
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => dismiss.mutate(n.id)}>
              Dismiss
            </Button>
          </div>
        </div>
      ))}
      {query.hasNextPage && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            size="sm"
            loading={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}

export default function InboxPage() {
  const { markAllAsRead } = useNotificationActions();
  const unread = useUnreadCount();

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Inbox" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={() => markAllAsRead.mutate()}
          disabled={!unread.data}
        >
          <CheckCheck className="h-4 w-4" />
          Mark all as read
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((t) => (
          <TabsContent key={t.value} value={t.value} className="mt-4">
            <NotificationList type={t.type} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
