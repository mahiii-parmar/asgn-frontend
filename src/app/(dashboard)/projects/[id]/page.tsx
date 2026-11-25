"use client";

import { use } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Download, FolderX, Paperclip } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { AvatarGroup } from "@/components/shared/avatar";
import { ProgressBar } from "@/components/shared/metric-card";
import { Badge } from "@/components/shared/badge";
import {
  CardSkeleton,
  EmptyState,
  ErrorState,
  ListSkeleton,
  LoadingSkeleton,
} from "@/components/shared/empty-state";
import { KanbanBoard } from "@/components/tasks/kanban-board";
import { AreaChartComponent } from "@/components/charts";
import {
  useProject,
  useProjectActivity,
  useProjectAnalytics,
  useProjectFiles,
} from "@/hooks/use-projects";
import { useChangeTaskStatus, useTasks } from "@/hooks/use-tasks";
import { projectsApi } from "@/lib/projects-api";
import { reportsApi } from "@/lib/reports-api";
import { formatRelativeTime } from "@/lib/utils";
import { useTaskStore } from "@/stores";

const SHORT_DATE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const fmt = (d: string | null) => (d ? format(new Date(d), "MMM d, yyyy") : null);

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const project = useProject(id);
  const { openTask, setCreateModalOpen } = useTaskStore();
  const tasks = useTasks({ projectId: id, limit: 100 });
  const changeStatus = useChangeTaskStatus();

  if (project.isError) {
    const notFound = (project.error as { status?: number }).status === 404;
    return notFound ? (
      <EmptyState icon={FolderX} title="Project not found" description="It may have been deleted, or it isn't in your organization." />
    ) : (
      <ErrorState error={project.error} onRetry={() => project.refetch()} />
    );
  }
  if (!project.data) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <ListSkeleton count={4} />
      </div>
    );
  }

  const p = project.data;
  const dates = [fmt(p.startDate), fmt(p.dueDate)];

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Projects", href: "/projects" }, { label: p.name }]} />

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
              style={{ backgroundColor: `${p.color}20` }}
            >
              {p.emoji}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{p.name}</h1>
              {p.description && <p className="text-muted-foreground mt-1">{p.description}</p>}
              <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
                {p.owner && <span>Owner: {p.owner.name}</span>}
                {(dates[0] || dates[1]) && (
                  <>
                    <span>·</span>
                    <span>{dates[0] ?? "No start"} — {dates[1] ?? "No due date"}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <AvatarGroup users={p.teamMembers} />
            <Badge className="capitalize">{p.status.replace("_", " ")}</Badge>
          </div>
        </div>
        <ProgressBar value={p.progress} showLabel className="mt-6" />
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
          {tasks.isError ? (
            <ErrorState error={tasks.error} onRetry={() => tasks.refetch()} />
          ) : !tasks.data ? (
            <LoadingSkeleton className="h-64 w-full" />
          ) : (
            <KanbanBoard
              tasks={tasks.data.data}
              onTaskClick={openTask}
              onStatusChange={(taskId, status) => changeStatus.mutate({ id: taskId, status })}
              onAddTask={() => setCreateModalOpen(true, { projectId: id })}
            />
          )}
        </TabsContent>
        <TabsContent value="overview" className="mt-4">
          <OverviewTab projectId={id} />
        </TabsContent>
        <TabsContent value="files" className="mt-4">
          <FilesTab projectId={id} />
        </TabsContent>
        <TabsContent value="activity" className="mt-4">
          <ActivityTab projectId={id} />
        </TabsContent>
        <TabsContent value="settings" className="mt-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 text-sm dark:border-slate-700 dark:bg-slate-800 space-y-2">
            <p><span className="text-muted-foreground">Visibility:</span> <span className="capitalize">{p.visibility}</span></p>
            <p><span className="text-muted-foreground">Team:</span> {p.teamName ?? "None"}</p>
            <p>
              <span className="text-muted-foreground">Members:</span>{" "}
              {p.teamMembers.map((m) => m.name).join(", ") || "None"}
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OverviewTab({ projectId }: { projectId: string }) {
  const analytics = useProjectAnalytics(projectId);
  const trend = useQuery({
    queryKey: ["reports", "completion-rate", { projectId, period: "last_90_days" }],
    queryFn: () => reportsApi.completionRate({ projectId, period: "last_90_days" }),
  });

  return (
    <>
      {analytics.isError ? (
        <ErrorState error={analytics.error} onRetry={() => analytics.refetch()} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Tasks", value: analytics.data?.totalTasks },
            { label: "Completed", value: analytics.data ? (analytics.data.byStatus.completed ?? 0) + (analytics.data.byStatus.closed ?? 0) : undefined, tone: "text-emerald-600" },
            { label: "Overdue", value: analytics.data?.overdueCount, tone: "text-rose-600" },
            { label: "Completion", value: analytics.data ? `${analytics.data.completionRate}%` : undefined },
          ].map((m) => (
            <div key={m.label} className="rounded-xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <p className="text-sm text-muted-foreground">{m.label}</p>
              {m.value === undefined ? (
                <LoadingSkeleton className="mt-2 h-7 w-12" />
              ) : (
                <p className={`text-2xl font-bold mt-1 ${m.tone ?? ""}`}>{m.value}</p>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="font-semibold mb-4">Completion Rate (last 90 days, by week)</h3>
        {trend.isError ? (
          <ErrorState error={trend.error} onRetry={() => trend.refetch()} />
        ) : !trend.data ? (
          <LoadingSkeleton className="h-60 w-full" />
        ) : trend.data.every((pt) => pt.total === 0) ? (
          <p className="flex h-60 items-center justify-center text-sm text-muted-foreground">
            No tasks were due in the last 90 days.
          </p>
        ) : (
          <AreaChartComponent
            data={trend.data.map((pt) => ({
              date: SHORT_DATE.format(new Date(`${pt.date}T00:00:00Z`)),
              rate: pt.rate,
            }))}
          />
        )}
      </div>
    </>
  );
}

function FilesTab({ projectId }: { projectId: string }) {
  const files = useProjectFiles(projectId);
  const download = async (fileId: string) => {
    const { downloadUrl } = await projectsApi.fileDownload(projectId, fileId);
    if (downloadUrl) window.open(downloadUrl, "_blank", "noopener");
  };

  if (files.isError) return <ErrorState error={files.error} onRetry={() => files.refetch()} />;
  if (!files.data) return <ListSkeleton count={2} />;
  if (files.data.length === 0) {
    return <p className="text-sm text-muted-foreground">No project files yet. Task attachments live on each task.</p>;
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {files.data.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => download(f.id)}
          className="rounded-xl border border-slate-100 bg-white p-4 text-left hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700/50"
        >
          <div className="flex h-20 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700 mb-3">
            <Paperclip className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium truncate">{f.fileName}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Download className="h-3 w-3" /> {f.uploader.name} · {formatRelativeTime(new Date(f.createdAt))}
          </p>
        </button>
      ))}
    </div>
  );
}

function ActivityTab({ projectId }: { projectId: string }) {
  const activity = useProjectActivity(projectId);
  if (activity.isError) return <ErrorState error={activity.error} onRetry={() => activity.refetch()} />;
  if (!activity.data) return <ListSkeleton count={3} />;
  if (activity.data.length === 0) return <p className="text-sm text-muted-foreground">No activity yet.</p>;
  return (
    <div className="space-y-4">
      {activity.data.map((a) => (
        <div key={a.id} className="flex gap-3 text-sm">
          <div className="h-2 w-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
          <div className="min-w-0">
            <p>
              <span className="font-medium">{a.user?.name ?? "Someone"}</span> {a.description}
              {a.entityType === "task" && a.entityName && a.entityId && (
                <>
                  {" · "}
                  <Link href={`/tasks?task=${a.entityId}`} className="text-indigo-600 hover:underline dark:text-indigo-400">
                    {a.entityName}
                  </Link>
                </>
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{formatRelativeTime(new Date(a.createdAt))}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
