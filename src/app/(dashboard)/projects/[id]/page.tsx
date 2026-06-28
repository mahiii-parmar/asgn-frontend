"use client";

import { use } from "react";
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { AvatarGroup } from "@/components/shared/avatar";
import { ProgressBar } from "@/components/shared/metric-card";
import { Badge } from "@/components/shared/badge";
import { KanbanBoard } from "@/components/tasks/kanban-board";
import { AreaChartComponent } from "@/components/charts";
import { projects, reportCompletionData } from "@/lib/mock-data";
import { useTaskStore } from "@/stores";
import { notFound } from "next/navigation";

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const project = projects.find((p) => p.id === id);
  const { setActiveTask, setDetailDrawerOpen } = useTaskStore();

  if (!project) notFound();

  const handleTaskClick = (taskId: string) => {
    setActiveTask(taskId);
    setDetailDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Projects", href: "/projects" }, { label: project.name }]} />

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
              style={{ backgroundColor: `${project.color}20` }}
            >
              {project.emoji}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <p className="text-muted-foreground mt-1">{project.description}</p>
              <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
                <span>Owner: {project.owner.name}</span>
                <span>·</span>
                <span>{format(new Date(project.startDate), "MMM d, yyyy")} — {format(new Date(project.dueDate), "MMM d, yyyy")}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <AvatarGroup users={project.teamMembers} />
            <Badge>{project.status.replace("_", " ")}</Badge>
          </div>
        </div>
        <ProgressBar value={project.progress} showLabel className="mt-6" />
      </div>

      <Tabs defaultValue="tasks">
        <TabsList>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="tasks" className="mt-4">
          <KanbanBoard onTaskClick={handleTaskClick} />
        </TabsContent>
        <TabsContent value="overview" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-sm text-muted-foreground">Total Tasks</p>
              <p className="text-2xl font-bold mt-1">{project.taskCount}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold mt-1 text-emerald-600">{project.completedCount}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-sm text-muted-foreground">Progress</p>
              <p className="text-2xl font-bold mt-1">{project.progress}%</p>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="font-semibold mb-4">Burndown Chart</h3>
            <AreaChartComponent data={reportCompletionData} />
          </div>
        </TabsContent>
        <TabsContent value="files" className="mt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["wireframes-v2.fig", "Q2-reports.pdf", "api-docs.md", "brand-guide.pdf"].map((file) => (
              <div key={file} className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                <div className="h-20 rounded-lg bg-slate-100 dark:bg-slate-700 mb-3" />
                <p className="text-sm font-medium truncate">{file}</p>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="activity" className="mt-4">
          <div className="space-y-4">
            {["Project created", "Team members added", "First task completed", "Milestone reached"].map((a, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <div className="h-2 w-2 rounded-full bg-indigo-500 mt-1.5" />
                <span>{a}</span>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="settings" className="mt-4">
          <p className="text-muted-foreground">Project settings and configuration options.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
