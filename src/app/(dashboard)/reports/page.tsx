"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import {
  AreaChartComponent,
  BarChartComponent,
  PieChartComponent,
  SlaBarChart,
} from "@/components/charts";
import { StarRating } from "@/components/shared/star-rating";
import { ErrorState, LoadingSkeleton } from "@/components/shared/empty-state";
import { useOrgMembers, useProjectList } from "@/hooks/use-org";
import { useReportExport, useReportOverview } from "@/hooks/use-reports";
import { cn } from "@/lib/utils";
import type { ReportExportFormat, ReportFilters, ReportPeriod } from "@/types/api";

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: "last_30_days", label: "Last 30 days" },
  { value: "last_90_days", label: "Last 90 days" },
  { value: "this_quarter", label: "This quarter" },
];

const SHORT_DATE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const selectClass =
  "rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800";

function ChartCard({
  title,
  loading,
  empty,
  children,
}: {
  title: string;
  loading: boolean;
  empty: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <h3 className="font-semibold mb-4">{title}</h3>
      {loading ? (
        <LoadingSkeleton className="h-60 w-full" />
      ) : empty ? (
        <p className="flex h-60 items-center justify-center text-sm text-muted-foreground">
          No data for these filters.
        </p>
      ) : (
        children
      )}
    </div>
  );
}

export default function ReportsPage() {
  const [filters, setFilters] = useState<ReportFilters>({ period: "last_30_days" });
  const report = useReportOverview(filters);
  const members = useOrgMembers();
  const projects = useProjectList();
  const exporter = useReportExport();

  const data = report.data;
  const loading = !data;
  const runExport = (format: ReportExportFormat) => exporter.mutate({ format, filters });
  const exporting = (format: ReportExportFormat) =>
    exporter.isPending && exporter.variables?.format === format;

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Reports" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">Track team performance and project metrics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" loading={exporting("pdf")} disabled={exporter.isPending} onClick={() => runExport("pdf")}>
            <FileText className="h-4 w-4" /> PDF
          </Button>
          <Button variant="outline" size="sm" loading={exporting("xlsx")} disabled={exporter.isPending} onClick={() => runExport("xlsx")}>
            <FileSpreadsheet className="h-4 w-4" /> Excel
          </Button>
          <Button variant="outline" size="sm" loading={exporting("csv")} disabled={exporter.isPending} onClick={() => runExport("csv")}>
            <Download className="h-4 w-4" /> CSV
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          aria-label="Period"
          className={selectClass}
          value={filters.period}
          onChange={(e) => setFilters((f) => ({ ...f, period: e.target.value as ReportPeriod }))}
        >
          {PERIODS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Team member"
          className={selectClass}
          value={filters.userId ?? ""}
          onChange={(e) => setFilters((f) => ({ ...f, userId: e.target.value || undefined }))}
        >
          <option value="">All team members</option>
          {(members.data ?? []).map((m) => (
            <option key={m.user.id} value={m.user.id}>
              {m.user.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Project"
          className={selectClass}
          value={filters.projectId ?? ""}
          onChange={(e) => setFilters((f) => ({ ...f, projectId: e.target.value || undefined }))}
        >
          <option value="">All projects</option>
          {(projects.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {data && (
          <span className="self-center text-xs text-muted-foreground">
            {SHORT_DATE.format(new Date(data.filters.from))} – {SHORT_DATE.format(new Date(data.filters.to))}
          </span>
        )}
      </div>

      {report.isError && !data ? (
        <ErrorState error={report.error} onRetry={() => report.refetch()} />
      ) : (
        <div className={cn("space-y-6 transition-opacity", report.isPlaceholderData && "opacity-60")}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Task Completion Rate"
              loading={loading}
              empty={!!data && data.completionRate.every((p) => p.total === 0)}
            >
              <AreaChartComponent
                data={(data?.completionRate ?? []).map((p) => ({
                  date: SHORT_DATE.format(new Date(`${p.date}T00:00:00Z`)),
                  rate: p.rate,
                }))}
              />
            </ChartCard>
            <ChartCard title="Team Productivity" loading={loading} empty={!!data && data.productivity.length === 0}>
              <BarChartComponent
                data={(data?.productivity ?? []).map((p) => ({
                  name: p.name.split(" ")[0],
                  completed: p.completed,
                  assigned: p.assigned,
                }))}
              />
            </ChartCard>
            <ChartCard title="SLA Adherence" loading={loading} empty={!!data && data.slaAdherence.length === 0}>
              <SlaBarChart
                data={(data?.slaAdherence ?? []).map((p) => ({
                  name: p.projectName.slice(0, 15),
                  adherence: p.adherence ?? 0,
                }))}
              />
            </ChartCard>
            <ChartCard
              title="Overdue Tasks by Department"
              loading={loading}
              empty={!!data && data.overdueByTeam.length === 0}
            >
              <PieChartComponent
                data={(data?.overdueByTeam ?? []).map((o) => ({ name: o.teamName, value: o.overdueCount }))}
              />
            </ChartCard>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="font-semibold mb-4">Employee Performance Scorecards</h3>
            {loading ? (
              <LoadingSkeleton className="h-40 w-full" />
            ) : data.scorecards.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No members match these filters.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-700">
                      <th className="text-left py-3 px-2 font-medium">Name</th>
                      <th className="text-left py-3 px-2 font-medium">Department</th>
                      <th className="text-left py-3 px-2 font-medium">Completed</th>
                      <th className="text-left py-3 px-2 font-medium">On-time %</th>
                      <th className="text-left py-3 px-2 font-medium">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.scorecards.map((s) => (
                      <tr key={s.userId} className="border-b border-slate-50 dark:border-slate-800">
                        <td className="py-3 px-2 font-medium">{s.name}</td>
                        <td className="py-3 px-2 text-muted-foreground">{s.teamName ?? "Unassigned"}</td>
                        <td className="py-3 px-2">{s.tasksCompleted}</td>
                        <td className="py-3 px-2">{s.onTimeRate}%</td>
                        <td className="py-3 px-2">
                          <StarRating value={Math.round(s.overallScore)} readonly size="sm" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
