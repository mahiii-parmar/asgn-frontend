import type { Project, ProjectStatus } from "@/types";
import type { Paginated } from "@/types/api";
import { apiClient, toQuery } from "./api-client";
import type { ApiTask, TaskAttachment } from "./tasks-api";
import { toUiTask } from "./tasks-api";

interface ApiProjectMember {
  id: string;
  name: string;
  avatar?: string | null;
  role: "manager" | "member" | "viewer";
}

/** `ProjectResponseDto` on the backend. */
export interface ApiProject {
  id: string;
  name: string;
  description: string | null;
  status: "active" | "archived" | "completed";
  visibility: "public" | "private" | "team";
  teamId: string | null;
  teamName: string | null;
  startDate: string | null;
  dueDate: string | null;
  owner: { id: string; name: string; avatar?: string | null } | null;
  members: ApiProjectMember[];
  taskCount: number;
  completedCount: number;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectAnalytics {
  totalTasks: number;
  byStatus: Record<string, number>;
  overdueCount: number;
  completionRate: number;
}

const EMOJIS = ["🚀", "📦", "🎯", "🛠️", "📈", "🧭", "💡", "🧩", "📣", "🌱"];
const COLORS = ["#4F46E5", "#0EA5E9", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6"];

/** Stable per-project emoji/colour (the API doesn't store these). */
function hashOf(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

export function toUiProject(p: ApiProject): Project & { members: ApiProjectMember[] } {
  const h = hashOf(p.id);
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? "",
    emoji: EMOJIS[h % EMOJIS.length],
    color: COLORS[h % COLORS.length],
    progress: p.progress,
    taskCount: p.taskCount,
    completedCount: p.completedCount,
    dueDate: p.dueDate,
    startDate: p.startDate,
    status: p.status as ProjectStatus,
    teamMembers: p.members,
    members: p.members,
    owner: p.owner,
    visibility: p.visibility,
    teamId: p.teamId,
    teamName: p.teamName,
  };
}

export interface CreateProjectInput {
  name: string;
  description?: string;
  visibility?: "public" | "private" | "team";
  teamId?: string;
  startDate?: string;
  dueDate?: string;
}

export const projectsApi = {
  list: async () => (await apiClient.get<ApiProject[]>("/projects")).map(toUiProject),
  get: async (id: string) => toUiProject(await apiClient.get<ApiProject>(`/projects/${id}`)),
  create: async (input: CreateProjectInput) =>
    toUiProject(await apiClient.post<ApiProject>("/projects", input)),
  update: async (id: string, patch: Partial<CreateProjectInput>) =>
    toUiProject(await apiClient.put<ApiProject>(`/projects/${id}`, patch)),
  archive: async (id: string) => toUiProject(await apiClient.post<ApiProject>(`/projects/${id}/archive`)),
  remove: (id: string) => apiClient.delete<void>(`/projects/${id}`),
  addMember: (id: string, userId: string, role?: ApiProjectMember["role"]) =>
    apiClient.post<unknown>(`/projects/${id}/add-member`, { userId, role }),
  analytics: (id: string) => apiClient.get<ProjectAnalytics>(`/projects/${id}/analytics`),
  tasks: async (id: string, params: { page?: number; limit?: number } = {}) => {
    const page: Paginated<ApiTask> = await apiClient.getPage<ApiTask>(
      `/projects/${id}/tasks${toQuery(params)}`,
    );
    return { ...page, data: page.data.map(toUiTask) };
  },
  files: (id: string) => apiClient.get<TaskAttachment[]>(`/projects/${id}/attachments`),
  fileDownload: (id: string, fileId: string) =>
    apiClient.get<TaskAttachment>(`/projects/${id}/attachments/${fileId}/download`),
};
