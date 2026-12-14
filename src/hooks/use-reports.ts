"use client";

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { saveBlob } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { reportsApi } from "@/lib/reports-api";
import type { ReportExportFormat, ReportFilters } from "@/types/api";

export function useDashboardReport() {
  return useQuery({ queryKey: queryKeys.reports.dashboard, queryFn: reportsApi.dashboard });
}

export function useTeamWorkload() {
  return useQuery({ queryKey: queryKeys.reports.teamWorkload, queryFn: reportsApi.teamWorkload });
}

/** The whole Reports page; keeps showing the previous result while new filters load. */
export function useReportOverview(filters: ReportFilters) {
  return useQuery({
    queryKey: queryKeys.reports.overview(filters),
    queryFn: () => reportsApi.overview(filters),
    placeholderData: keepPreviousData,
  });
}

export function useReportExport() {
  return useMutation({
    mutationFn: async (args: { format: ReportExportFormat; filters: ReportFilters }) => {
      const { blob, fileName } = await reportsApi.export(args.format, args.filters);
      saveBlob(blob, fileName);
      return fileName;
    },
    onSuccess: (fileName) => toast.success(`Downloaded ${fileName}`),
    onError: (err) => toast.error(err instanceof Error ? err.message : "Export failed"),
  });
}
