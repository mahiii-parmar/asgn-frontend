"use client";

import { use } from "react";
import { format } from "date-fns";
import { CheckSquare, Clock, ListTodo, Star, UserX } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { Avatar } from "@/components/shared/avatar";
import { MetricCard } from "@/components/shared/metric-card";
import { StarRating } from "@/components/shared/star-rating";
import {
  CardSkeleton,
  EmptyState,
  ErrorState,
  ListSkeleton,
  LoadingSkeleton,
} from "@/components/shared/empty-state";
import { LineChartComponent } from "@/components/charts";
import { useTeamWorkload } from "@/hooks/use-reports";
import {
  useMember,
  usePerformanceTrend,
  useScorecards,
  useTasksByAssignee,
} from "@/hooks/use-team";
import { MEMBER_ROLE_LABELS, STATUS_CONFIG } from "@/lib/constants";
import { useTaskStore } from "@/stores";
import { cn } from "@/lib/utils";

const SHORT_DATE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export default function TeamMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const member = useMember(id);
  const scorecard = useScorecards({ period: "last_30_days", userId: id });
  const workload = useTeamWorkload();
  const trend = usePerformanceTrend(id, 30);
  const tasks = useTasksByAssignee(id);
  const openTask = useTaskStore((s) => s.openTask);

  if (member.isError) {
    return <ErrorState error={member.error} onRetry={() => member.refetch()} />;
  }
  if (member.isPending) {
    return (
      <div className="space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }
  if (!member.data) {
    return (
      <EmptyState
        icon={UserX}
        title="Member not found"
        description="This person isn't an active member of your organization."
      />
    );
  }

  const m = member.data;
  const score = scorecard.data?.[0];
  const rated = !!score && score.tasksCompleted > 0;
  const activeTasks = workload.data?.find((w) => w.userId === id)?.activeTasks ?? 0;
  const hasTrend = trend.data?.some((p) => p.avgScore !== null);

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Team", href: "/team" }, { label: m.user.name }]} />

      <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <Avatar name={m.user.name} src={m.user.avatar ?? undefined} size="xl" />
          <div>
            <h1 className="text-2xl font-bold">{m.user.name}</h1>
            <p className="text-muted-foreground">
              {MEMBER_ROLE_LABELS[m.role] ?? m.role} · {m.teamName ?? "No department"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">{m.user.email}</p>
            {m.joinedAt && (
              <p className="text-sm text-muted-foreground">
                Joined {format(new Date(m.joinedAt), "MMMM yyyy")}
              </p>
            )}
            <div className="mt-3">
              <StarRating value={Math.round(score?.overallScore ?? 0)} readonly />
            </div>
          </div>
        </div>
      </div>

      {scorecard.isError ? (
        <ErrorState error={scorecard.error} onRetry={() => scorecard.refetch()} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Tasks Completed (30d)" value={score?.tasksCompleted ?? "–"} icon={CheckSquare} accent="success" />
          <MetricCard title="Avg Rating (30d)" value={rated ? `${score.overallScore}/5` : "–"} icon={Star} />
          <MetricCard title="On-time Rate (30d)" value={rated ? `${score.onTimeRate}%` : "–"} icon={Clock} accent="success" />
          <MetricCard title="Current Tasks" value={workload.data ? activeTasks : "–"} icon={ListTodo} accent="warning" />
        </div>
      )}

      <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="text-lg font-semibold mb-4">Performance Trend (30 days)</h2>
        {trend.isError ? (
          <ErrorState error={trend.error} onRetry={() => trend.refetch()} />
        ) : !trend.data ? (
          <LoadingSkeleton className="h-48 w-full" />
        ) : !hasTrend ? (
          <p className="flex h-48 items-center justify-center text-sm text-muted-foreground">
            No ratings in the last 30 days.
          </p>
        ) : (
          <LineChartComponent
            data={trend.data.map((p) => ({
              day: SHORT_DATE.format(new Date(`${p.date}T00:00:00Z`)),
              score: p.avgScore,
            }))}
          />
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Task History</h2>
        {tasks.isError ? (
          <ErrorState error={tasks.error} onRetry={() => tasks.refetch()} />
        ) : !tasks.data ? (
          <ListSkeleton count={4} />
        ) : tasks.data.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tasks assigned yet.</p>
        ) : (
          <div className="space-y-2">
            {tasks.data.data.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => openTask(t.id)}
                className="flex w-full text-left items-center justify-between gap-4 rounded-xl border border-slate-100 bg-white px-4 py-3 text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700/50"
              >
                <span className="truncate font-medium">{t.title}</span>
                <span className="flex shrink-0 items-center gap-3">
                  {t.dueDate && (
                    <span className="text-xs text-muted-foreground">
                      Due {format(new Date(t.dueDate), "d MMM")}
                    </span>
                  )}
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", STATUS_CONFIG[t.status].bg)}>
                    {STATUS_CONFIG[t.status].label}
                  </span>
                </span>
              </button>
            ))}
            {tasks.data.total > tasks.data.data.length && (
              <p className="pt-1 text-xs text-muted-foreground">
                Showing the {tasks.data.data.length} most recent of {tasks.data.total} tasks.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
