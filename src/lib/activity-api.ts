import type { ActivityItem } from "@/types";
import { apiClient, toQuery } from "./api-client";

export const activityApi = {
  org: (params: { page?: number; limit?: number } = {}) =>
    apiClient.getPage<ActivityItem>(`/activities${toQuery(params)}`),
  task: (taskId: string, params: { page?: number; limit?: number } = {}) =>
    apiClient.getPage<ActivityItem>(`/tasks/${taskId}/activities${toQuery(params)}`),
  project: (projectId: string, params: { page?: number; limit?: number } = {}) =>
    apiClient.getPage<ActivityItem>(`/projects/${projectId}/activities${toQuery(params)}`),
};
