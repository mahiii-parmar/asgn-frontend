import type { Comment, Priority, Task, TaskStatus } from "@/types";
import type { BackendTaskStatus, Paginated } from "@/types/api";
import { apiClient, toQuery } from "./api-client";

// ---------- wire shapes (what the backend sends) ----------

interface ApiUserSummary {
  id: string;
  name: string;
  avatar?: string | null;
}

/** `TaskResponseDto` on the backend. */
export interface ApiTask {
  id: string;
  title: string;
  description: string | null;
  status: BackendTaskStatus;
  priority: Priority;
  dueAt: string | null;
  startAt: string | null;
  completedAt: string | null;
  projectId: string;
  projectName: string;
  parentTaskId: string | null;
  tags: string[];
  estimatedMinutes: number | null;
  actualMinutes: number | null;
  reopenCount: number;
  assignees: ApiUserSummary[];
  commentCount: number;
  attachmentCount: number;
  ratings: { userId: string; score: number }[];
  createdAt: string;
  updatedAt: string;
}

interface ApiComment {
  id: string;
  body: string;
  mentions: string[];
  createdAt: string;
  updatedAt: string;
  user: ApiUserSummary;
}

export interface TaskAttachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploader: { id: string; name: string };
  createdAt: string;
  downloadUrl?: string;
}

// ---------- status mapping (backend ↔ UI) ----------

const STATUS_TO_UI: Record<BackendTaskStatus, TaskStatus> = {
  assigned: "not_started",
  in_progress: "in_progress",
  review: "review",
  completed: "done",
  closed: "closed",
  cancelled: "cancelled",
};

export const STATUS_TO_API: Record<TaskStatus, BackendTaskStatus> = {
  not_started: "assigned",
  in_progress: "in_progress",
  review: "review",
  done: "completed",
  closed: "closed",
  cancelled: "cancelled",
};

export function toUiTask(t: ApiTask): Task {
  return {
    id: t.id,
    title: t.title,
    description: t.description ?? "",
    assignees: t.assignees,
    priority: t.priority,
    status: STATUS_TO_UI[t.status] ?? "not_started",
    dueDate: t.dueAt ?? undefined,
    projectId: t.projectId,
    projectName: t.projectName,
    tags: t.tags,
    estimatedHours: t.estimatedMinutes != null ? t.estimatedMinutes / 60 : undefined,
    actualHours: t.actualMinutes != null ? t.actualMinutes / 60 : undefined,
    commentCount: t.commentCount,
    attachmentCount: t.attachmentCount,
    ratings: t.ratings,
    reopenCount: t.reopenCount,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

function toUiComment(c: ApiComment): Comment {
  return { id: c.id, user: c.user, content: c.body, createdAt: c.createdAt, mentions: c.mentions };
}

// ---------- calls ----------

/** Filters for GET /tasks — UI status values, mapped to the API's on the way out. */
export interface TaskQuery {
  projectId?: string;
  assigneeId?: string;
  assignedById?: string;
  status?: TaskStatus;
  priority?: Priority;
  search?: string;
  /** Not done/closed/cancelled. */
  open?: boolean;
  overdue?: boolean;
  /** Only tasks without a due date. */
  undated?: boolean;
  dueFrom?: string;
  dueTo?: string;
  sort?: "createdAt:desc" | "createdAt:asc" | "updatedAt:desc" | "dueAt:asc" | "dueAt:desc" | "title:asc";
  page?: number;
  limit?: number;
}

export interface CreateTaskInput {
  projectId: string;
  title: string;
  description?: string;
  priority?: Priority;
  dueAt?: string;
  assigneeIds?: string[];
  tags?: string[];
}

export type UpdateTaskInput = Partial<Omit<CreateTaskInput, "assigneeIds">>;

export const tasksApi = {
  list: async (q: TaskQuery = {}): Promise<Paginated<Task>> => {
    const page = await apiClient.getPage<ApiTask>(
      `/tasks${toQuery({ ...q, status: q.status ? STATUS_TO_API[q.status] : undefined })}`,
    );
    return { ...page, data: page.data.map(toUiTask) };
  },
  get: async (id: string) => toUiTask(await apiClient.get<ApiTask>(`/tasks/${id}`)),
  create: async (input: CreateTaskInput) => toUiTask(await apiClient.post<ApiTask>("/tasks", input)),
  update: async (id: string, patch: UpdateTaskInput) =>
    toUiTask(await apiClient.put<ApiTask>(`/tasks/${id}`, patch)),
  changeStatus: async (id: string, status: TaskStatus, note?: string) =>
    toUiTask(
      await apiClient.patch<ApiTask>(`/tasks/${id}/status`, { status: STATUS_TO_API[status], note }),
    ),
  assign: async (id: string, userIds: string[]) =>
    toUiTask(await apiClient.post<ApiTask>(`/tasks/${id}/assign`, { userIds })),
  duplicate: async (id: string) => toUiTask(await apiClient.post<ApiTask>(`/tasks/${id}/duplicate`)),
  remove: (id: string) => apiClient.delete<void>(`/tasks/${id}`),
  /** Manager's Quality input (1–5) for one assignee; T and R are computed server-side. */
  rate: (id: string, body: { rateeId: string; quality: number; notes?: string }) =>
    apiClient.post<unknown>(`/tasks/${id}/rate`, body),

  comments: async (taskId: string) =>
    (await apiClient.get<ApiComment[]>(`/tasks/${taskId}/comments`)).map(toUiComment),
  addComment: async (taskId: string, body: string, mentions: string[] = []) =>
    toUiComment(await apiClient.post<ApiComment>(`/tasks/${taskId}/comments`, { body, mentions })),
  deleteComment: (taskId: string, commentId: string) =>
    apiClient.delete<void>(`/tasks/${taskId}/comments/${commentId}`),

  attachments: (taskId: string) => apiClient.get<TaskAttachment[]>(`/tasks/${taskId}/attachments`),
  attachmentDownload: (taskId: string, id: string) =>
    apiClient.get<TaskAttachment>(`/tasks/${taskId}/attachments/${id}/download`),
  deleteAttachment: (taskId: string, id: string) =>
    apiClient.delete<void>(`/tasks/${taskId}/attachments/${id}`),
  /** presign → PUT straight to object storage → confirm. */
  uploadAttachment: async (taskId: string, file: File): Promise<TaskAttachment> => {
    const meta = { fileName: file.name, mimeType: file.type || "application/octet-stream", sizeBytes: file.size };
    const { uploadUrl, s3Key } = await apiClient.post<{ uploadUrl: string; s3Key: string }>(
      `/tasks/${taskId}/attachments/presign`,
      meta,
    );
    const put = await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": meta.mimeType } });
    if (!put.ok) throw new Error(`Upload to storage failed (${put.status})`);
    return apiClient.post<TaskAttachment>(`/tasks/${taskId}/attachments`, { ...meta, s3Key });
  },
};
