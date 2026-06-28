"use client";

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
import {
  reportCompletionData,
  reportProductivityData,
  reportSlaData,
  reportOverdueData,
  users,
} from "@/lib/mock-data";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Reports" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">Track team performance and project metrics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><FileText className="h-4 w-4" /> PDF</Button>
          <Button variant="outline" size="sm"><FileSpreadsheet className="h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm"><Download className="h-4 w-4" /> CSV</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
          <option>Last 30 days</option>
          <option>Last 90 days</option>
          <option>This quarter</option>
        </select>
        <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
          <option>All team members</option>
          {users.map((u) => <option key={u.id}>{u.name}</option>)}
        </select>
        <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
          <option>All projects</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="font-semibold mb-4">Task Completion Rate</h3>
          <AreaChartComponent data={reportCompletionData} />
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="font-semibold mb-4">Team Productivity</h3>
          <BarChartComponent data={reportProductivityData} />
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="font-semibold mb-4">SLA Adherence</h3>
          <SlaBarChart data={reportSlaData} />
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <h3 className="font-semibold mb-4">Overdue Tasks by Department</h3>
          <PieChartComponent data={reportOverdueData} />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="font-semibold mb-4">Employee Performance Scorecards</h3>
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
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 dark:border-slate-800">
                  <td className="py-3 px-2 font-medium">{u.name}</td>
                  <td className="py-3 px-2 text-muted-foreground">{u.department}</td>
                  <td className="py-3 px-2">{u.tasksCompleted}</td>
                  <td className="py-3 px-2">{u.onTimeRate}%</td>
                  <td className="py-3 px-2"><StarRating value={Math.round(u.performanceScore)} readonly size="sm" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
