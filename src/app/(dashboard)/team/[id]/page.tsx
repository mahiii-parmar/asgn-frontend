"use client";

import { use } from "react";
import { format } from "date-fns";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { Avatar } from "@/components/shared/avatar";
import { MetricCard } from "@/components/shared/metric-card";
import { StarRating } from "@/components/shared/star-rating";
import { LineChartComponent } from "@/components/charts";
import { TaskRow } from "@/components/tasks/task-row";
import { CheckSquare, Star, Clock, ListTodo } from "lucide-react";
import { users, tasks, performanceTrendData } from "@/lib/mock-data";
import { useTaskStore } from "@/stores";
import { notFound } from "next/navigation";

export default function TeamMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const user = users.find((u) => u.id === id);
  const { toggleTaskComplete, setActiveTask, setDetailDrawerOpen } = useTaskStore();

  if (!user) notFound();

  const userTasks = tasks.filter((t) => t.assignees.some((a) => a.id === user.id));

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Team", href: "/team" }, { label: user.name }]} />

      <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <Avatar name={user.name} size="xl" showOnline isOnline={user.isOnline} />
          <div>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground capitalize">{user.role} · {user.department}</p>
            <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
            <p className="text-sm text-muted-foreground">Joined {format(new Date(user.joinDate), "MMMM yyyy")}</p>
            <div className="mt-3">
              <StarRating value={Math.round(user.performanceScore)} readonly />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Tasks Completed" value={user.tasksCompleted} icon={CheckSquare} accent="success" />
        <MetricCard title="Avg Rating" value={user.performanceScore} icon={Star} />
        <MetricCard title="On-time Rate" value={`${user.onTimeRate}%`} icon={Clock} accent="success" />
        <MetricCard title="Current Tasks" value={user.currentTasks} icon={ListTodo} accent="warning" />
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="text-lg font-semibold mb-4">Performance Trend (30 days)</h2>
        <LineChartComponent data={performanceTrendData} />
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Task History</h2>
        <div className="space-y-2">
          {userTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={toggleTaskComplete}
              onClick={(tid) => {
                setActiveTask(tid);
                setDetailDrawerOpen(true);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
