"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { EmptyState } from "@/components/shared/empty-state";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { Bell, CheckCheck } from "lucide-react";
import { useNotificationStore } from "@/stores";
import { formatRelativeTime } from "@/lib/utils";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function InboxPage() {
  const { notifications, markAsRead, markAllAsRead, dismiss } = useNotificationStore();

  const filterByType = (type?: string) =>
    type ? notifications.filter((n) => n.type === type) : notifications;

  const NotificationList = ({ items }: { items: typeof notifications }) => {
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
            <Avatar name={n.actor.name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm">
                <span className="font-medium">{n.actor.name}</span>{" "}
                {n.message}{" "}
                {n.taskTitle && (
                  <Link href={`/tasks?task=${n.taskId}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                    {n.taskTitle}
                  </Link>
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {formatRelativeTime(new Date(n.createdAt))}
              </p>
            </div>
            <div className="flex gap-1 shrink-0">
              {!n.read && (
                <Button variant="ghost" size="sm" onClick={() => markAsRead(n.id)}>
                  Mark read
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => dismiss(n.id)}>
                Dismiss
              </Button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Inbox" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <Button variant="outline" size="sm" onClick={markAllAsRead}>
          <CheckCheck className="h-4 w-4" />
          Mark all as read
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="mentions">Mentions</TabsTrigger>
          <TabsTrigger value="updates">Task Updates</TabsTrigger>
          <TabsTrigger value="reminders">Reminders</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          <NotificationList items={notifications} />
        </TabsContent>
        <TabsContent value="mentions" className="mt-4">
          <NotificationList items={filterByType("mention")} />
        </TabsContent>
        <TabsContent value="updates" className="mt-4">
          <NotificationList items={filterByType("task_update")} />
        </TabsContent>
        <TabsContent value="reminders" className="mt-4">
          <NotificationList items={filterByType("reminder")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
