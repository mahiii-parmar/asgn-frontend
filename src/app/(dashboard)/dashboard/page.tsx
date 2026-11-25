"use client";

import { format } from "date-fns";
import { CheckSquare, AlertTriangle, Clock, Eye } from "lucide-react";
import { MetricCard } from "@/components/shared/metric-card";
import { TaskRow } from "@/components/tasks/task-row";
import { DonutChart, HorizontalBarChart } from "@/components/charts";
import { PriorityIcon } from "@/components/shared/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CardSkeleton, ErrorState, ListSkeleton, LoadingSkeleton } from "@/components/shared/empty-state";
import { useDashboardReport, useTeamWorkload } from "@/hooks/use-reports";
import { useOrgActivity } from "@/hooks/use-org";
import { getGreeting, formatRelativeTime } from "@/lib/utils";
import { useState } from "react";
import { useProjectList } from "@/hooks/use-org";
import { useChangeTaskStatus, useCreateTask, useTasks } from "@/hooks/use-tasks";
import { useAuthStore, useTaskStore } from "@/stores";
import type { ActivityItem } from "@/types";

const WEEKDAY = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "UTC" });

/** Where an activity row's entity name links to. */
function activityHref(a: ActivityItem): string | null {
  if (!a.entityId) return null;
  if (a.entityType === "task") return `/tasks?task=${a.entityId}`;
  if (a.entityType === "project") return `/projects/${a.entityId}`;
  return null;
}

export default function DashboardPage() {
  const { openTask } = useTaskStore();
  const user = useAuthStore((s) => s.user);
  // Mine, still open, soonest due first (undated last).
  const myTasks = useTasks({ assigneeId: user?.id, open: true, sort: "dueAt:asc", limit: 6 }, { enabled: !!user });
  // Org-wide open tasks due from now on.
  const [now] = useState(() => new Date().toISOString());
  const upcoming = useTasks({ open: true, dueFrom: now, sort: "dueAt:asc", limit: 4 });
  const changeStatus = useChangeTaskStatus();
  const createTask = useCreateTask();
  const projects = useProjectList();
  const [quickTitle, setQuickTitle] = useState("");

  const toggleComplete = (id: string) => {
    const t = myTasks.data?.data.find((x) => x.id === id);
    if (t) changeStatus.mutate({ id, status: t.status === "done" ? "not_started" : "done" });
  };
  const quickCreate = () => {
    const title = quickTitle.trim();
    const projectId = projects.data?.[0]?.id;
    if (!title || !projectId || !user) return;
    createTask.mutate(
      { projectId, title, assigneeIds: [user.id] },
      { onSuccess: () => setQuickTitle("") },
    );
  };
  const stats = useDashboardReport();
  const workload = useTeamWorkload();
  const activity = useOrgActivity(5);

  // Bucket dates are UTC calendar days — label them in UTC too.
  const chartData = (stats.data?.weeklyCompletion ?? []).map((d) => ({
    name: WEEKDAY.format(new Date(`${d.date}T00:00:00Z`)),
    value: d.completed,
  }));
  const todayRate =
    stats.data && stats.data.totalTasksToday > 0
      ? `${Math.round((stats.data.tasksCompleted / stats.data.totalTasksToday) * 100)}%`
      : "—";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{getGreeting()}, {user?.name.split(" ")[0] ?? "there"} 👋</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your team today.</p>
      </div>

      {stats.isError ? (
        <ErrorState error={stats.error} onRetry={() => stats.refetch()} />
      ) : !stats.data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Total Tasks Today" value={stats.data.totalTasksToday} icon={CheckSquare} />
          <MetricCard title="Tasks Completed" value={stats.data.tasksCompleted} icon={CheckSquare} accent="success" />
          <MetricCard title="Overdue Tasks" value={stats.data.overdueTasks} icon={AlertTriangle} accent="danger" />
          <MetricCard title="Pending Review" value={stats.data.pendingReview} icon={Eye} accent="warning" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-semibold mb-4">Weekly Task Completion</h2>
            {stats.data ? (
              <DonutChart data={chartData} centerLabel={todayRate} />
            ) : (
              <LoadingSkeleton className="h-48 w-full" />
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">My Tasks Today</h2>
            </div>
            <form
              className="flex gap-2 mb-4"
              onSubmit={(e) => {
                e.preventDefault();
                quickCreate();
              }}
            >
              <Input
                placeholder={
                  projects.data?.length === 0
                    ? "Create a project first to add tasks"
                    : `Quick create a task in ${projects.data?.[0]?.name ?? "…"}`
                }
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                disabled={!projects.data?.length}
                className="flex-1"
                aria-label="Quick create a task"
              />
              <Button type="submit" size="sm" loading={createTask.isPending} disabled={!quickTitle.trim()}>
                Add
              </Button>
            </form>
            {myTasks.isError ? (
              <ErrorState error={myTasks.error} onRetry={() => myTasks.refetch()} />
            ) : !myTasks.data ? (
              <ListSkeleton count={3} />
            ) : myTasks.data.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing open on your plate. 🎉</p>
            ) : (
              <div className="space-y-2">
                {myTasks.data.data.map((task) => (
                  <TaskRow key={task.id} task={task} onToggle={toggleComplete} onClick={openTask} />
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-semibold mb-4">Team Workload</h2>
            {workload.isError ? (
              <ErrorState error={workload.error} onRetry={() => workload.refetch()} />
            ) : !workload.data ? (
              <LoadingSkeleton className="h-40 w-full" />
            ) : workload.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">No active assignments.</p>
            ) : (
              <HorizontalBarChart
                data={workload.data.map((w) => ({ name: w.name.split(" ")[0], tasks: w.activeTasks }))}
              />
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-semibold mb-4">Activity Timeline</h2>
            {activity.isError ? (
              <ErrorState error={activity.error} onRetry={() => activity.refetch()} />
            ) : !activity.data ? (
              <ListSkeleton count={3} />
            ) : activity.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <div className="space-y-4">
                {activity.data.map((a) => {
                  const href = activityHref(a);
                  return (
                    <div key={a.id} className="flex gap-3">
                      <div className="mt-1 h-2 w-2 rounded-full bg-indigo-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm">
                          <span className="font-medium">{a.user?.name ?? "Someone"}</span> {a.description}
                          {a.entityName && (
                            <>
                              {" · "}
                              {href ? (
                                <Link href={href} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                                  {a.entityName}
                                </Link>
                              ) : (
                                <span className="text-indigo-600 dark:text-indigo-400">{a.entityName}</span>
                              )}
                            </>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {formatRelativeTime(new Date(a.createdAt))}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              Upcoming Deadlines
            </h2>
            {upcoming.isError ? (
              <ErrorState error={upcoming.error} onRetry={() => upcoming.refetch()} />
            ) : !upcoming.data ? (
              <ListSkeleton count={3} />
            ) : upcoming.data.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming deadlines.</p>
            ) : (
            <div className="space-y-3">
              {upcoming.data.data.map((task) => (
                <button
                  key={task.id}
                  onClick={() => openTask(task.id)}
                  className="w-full flex items-center justify-between rounded-lg p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.projectName}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <PriorityIcon priority={task.priority} />
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(task.dueDate!), "MMM d")}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
