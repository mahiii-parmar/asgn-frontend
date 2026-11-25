"use client";

import { useQuery } from "@tanstack/react-query";
import { activityApi } from "@/lib/activity-api";
import { orgsApi } from "@/lib/orgs-api";
import { projectsApi } from "@/lib/projects-api";
import { queryKeys } from "@/lib/query-keys";

export function useCurrentOrg() {
  return useQuery({
    queryKey: queryKeys.currentOrg,
    queryFn: orgsApi.current,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProjectList() {
  return useQuery({ queryKey: queryKeys.projects.list(), queryFn: projectsApi.list });
}

/** Active members of the current org (first 100 — enough for filter dropdowns). */
export function useOrgMembers() {
  return useQuery({
    queryKey: queryKeys.orgMembers,
    queryFn: () => orgsApi.members({ limit: 100 }),
    select: (page) => page.data.filter((m) => m.status === "active"),
  });
}

/** Org-wide activity feed — the dashboard timeline. */
export function useOrgActivity(limit: number) {
  return useQuery({
    queryKey: queryKeys.activity.org(limit),
    queryFn: () => activityApi.org({ limit }),
    select: (page) => page.data,
  });
}
