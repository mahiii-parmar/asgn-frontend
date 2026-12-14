"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { activityApi } from "@/lib/activity-api";
import { projectsApi, type CreateProjectInput } from "@/lib/projects-api";
import { queryKeys } from "@/lib/query-keys";

export function useProject(id: string) {
  return useQuery({ queryKey: queryKeys.projects.detail(id), queryFn: () => projectsApi.get(id) });
}

export function useProjectAnalytics(id: string) {
  return useQuery({
    queryKey: queryKeys.projects.analytics(id),
    queryFn: () => projectsApi.analytics(id),
  });
}

export function useProjectFiles(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.projects.files(id),
    queryFn: () => projectsApi.files(id),
    enabled,
  });
}

export function useProjectActivity(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.activity.project(id),
    queryFn: () => activityApi.project(id, { limit: 50 }),
    select: (page) => page.data,
    enabled,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProjectInput) => projectsApi.create(input),
    onSuccess: (p) => {
      qc.setQueryData(queryKeys.projects.detail(p.id), p);
      toast.success(`Project "${p.name}" created`);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Couldn't create the project"),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.projects.all }),
  });
}
