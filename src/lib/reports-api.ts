import type {
  DashboardReport,
  FullReport,
  PerformanceTrendPoint,
  ReportExportFormat,
  ReportFilters,
  ScorecardRow,
  TeamWorkloadItem,
} from "@/types/api";
import { apiClient, toQuery } from "./api-client";

export const reportsApi = {
  dashboard: () => apiClient.get<DashboardReport>("/reports/dashboard"),
  teamWorkload: () => apiClient.get<TeamWorkloadItem[]>("/reports/team-workload"),
  scorecards: (filters: ReportFilters) =>
    apiClient.get<ScorecardRow[]>(`/reports/scorecards${toQuery(filters)}`),
  /** Daily average rating — org-wide, or one member with `userId`. */
  performanceTrend: (params: { days?: number; userId?: string }) =>
    apiClient.get<PerformanceTrendPoint[]>(`/reports/performance-trend${toQuery(params)}`),
  completionRate: (filters: ReportFilters) =>
    apiClient.get<FullReport["completionRate"]>(`/reports/completion-rate${toQuery(filters)}`),
  /** The whole Reports page for one set of filters. */
  overview: (filters: ReportFilters) =>
    apiClient.get<FullReport>(`/reports/overview${toQuery(filters)}`),
  /** pdf/xlsx = the full report, csv = the scorecards table. */
  export: (format: ReportExportFormat, filters: ReportFilters) =>
    apiClient.download(
      `/reports/export${toQuery({ ...filters, format })}`,
      `asgn-report.${format}`,
    ),
};
