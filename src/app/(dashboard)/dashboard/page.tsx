"use client";

import { format } from "date-fns";
import { CheckSquare, AlertTriangle, Clock, Eye } from "lucide-react";
import { MetricCard } from "@/components/shared/metric-card";
import { TaskRow } from "@/components/tasks/task-row";
import { DonutChart, HorizontalBarChart } from "@/components/charts";
import { PriorityIcon } from "@/components/shared/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getGreeting } from "@/lib/utils";
import {
  currentUser,
  dashboardStats,
  weeklyCompletionData,
  teamWorkloadData,
  tasks,
} from "@/lib/mock-data";
import { useTaskStore } from "@/stores";
import { formatRelativeTime } from "@/lib/utils";

export default function DashboardPage() {
  const { toggleTaskComplete, setActiveTask, setDetailDrawerOpen } = useTaskStore();
  const todayTasks = tasks.filter((t) => t.status !== "done" && t.status !== "closed").slice(0, 6);
  const upcomingDeadlines = tasks
    .filter((t) => t.dueDate && t.status !== "done")
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 4);

  const chartData = weeklyCompletionData.map((d) => ({
    name: d.name,
    value: d.completed,
  }));

  const handleTaskClick = (id: string) => {
    setActiveTask(id);
    setDetailDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{getGreeting()}, {currentUser.name.split(" ")[0]} 👋</h1>
        <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your team today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Tasks Today" value={dashboardStats.totalTasksToday} icon={CheckSquare} />
        <MetricCard title="Tasks Completed" value={dashboardStats.tasksCompleted} icon={CheckSquare} accent="success" trend="+12% from yesterday" />
        <MetricCard title="Overdue Tasks" value={dashboardStats.overdueTasks} icon={AlertTriangle} accent="danger" />
        <MetricCard title="Pending Review" value={dashboardStats.pendingReview} icon={Eye} accent="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-semibold mb-4">Weekly Task Completion</h2>
            <DonutChart
              data={chartData}
              centerLabel={`${Math.round((dashboardStats.tasksCompleted / dashboardStats.totalTasksToday) * 100)}%`}
            />
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">My Tasks Today</h2>
            </div>
            <div className="flex gap-2 mb-4">
              <Input placeholder="Quick create a task..." className="flex-1" />
              <Button size="sm">Add</Button>
            </div>
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={toggleTaskComplete}
                  onClick={handleTaskClick}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-semibold mb-4">Team Workload</h2>
            <HorizontalBarChart data={teamWorkloadData} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-semibold mb-4">Activity Timeline</h2>
            <div className="space-y-4">
              {tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="flex gap-3">
                  <div className="mt-1 h-2 w-2 rounded-full bg-indigo-500 shrink-0" />
                  <div>
                    <p className="text-sm">
                      <span className="font-medium">{task.assignees[0]?.name || "Unassigned"}</span>{" "}
                      updated <span className="text-indigo-600 dark:text-indigo-400">{task.title}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatRelativeTime(new Date(task.updatedAt))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              Upcoming Deadlines
            </h2>
            <div className="space-y-3">
              {upcomingDeadlines.map((task) => (
                <button
                  key={task.id}
                  onClick={() => handleTaskClick(task.id)}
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
          </div>
        </div>
      </div>
    </div>
  );
}
