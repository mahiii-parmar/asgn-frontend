"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { activityApi } from "@/lib/activity-api";
import { queryKeys } from "@/lib/query-keys";
import {
  tasksApi,
  type CreateTaskInput,
  type TaskQuery,
  type UpdateTaskInput,
} from "@/lib/tasks-api";
import type { Task, TaskStatus } from "@/types";
import type { Paginated } from "@/types/api";

const errorMessage = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;

/** Everything a task change can affect: task lists/detail, project counts, dashboard/report numbers, feeds. */
function invalidateTaskWorld(qc: QueryClient): void {
  for (const key of [queryKeys.tasks.all, queryKeys.projects.all, ["reports"], ["activity"]]) {
    qc.invalidateQueries({ queryKey: key });
  }
}

/** Applies a patch to a task in every cached list and in its detail cache. Returns a rollback. */
function patchTaskEverywhere(qc: QueryClient, id: string, patch: Partial<Task>): () => void {
  const lists = qc.getQueriesData<Paginated<Task>>({ queryKey: queryKeys.tasks.lists });
  const detail = qc.getQueryData<Task>(queryKeys.tasks.detail(id));
  for (const [key, page] of lists) {
    if (!page) continue;
    qc.setQueryData<Paginated<Task>>(key, {
      ...page,
      data: page.data.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    });
  }
  if (detail) qc.setQueryData<Task>(queryKeys.tasks.detail(id), { ...detail, ...patch });
  return () => {
    for (const [key, page] of lists) qc.setQueryData(key, page);
    if (detail) qc.setQueryData(queryKeys.tasks.detail(id), detail);
  };
}

// ---------- reads ----------

export function useTasks(q: TaskQuery, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: queryKeys.tasks.list(q),
    queryFn: () => tasksApi.list(q),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useTask(id: string | null) {
  return useQuery({
    queryKey: queryKeys.tasks.detail(id ?? ""),
    queryFn: () => tasksApi.get(id!),
    enabled: !!id,
  });
}

export function useTaskComments(id: string | null) {
  return useQuery({
    queryKey: queryKeys.tasks.comments(id ?? ""),
    queryFn: () => tasksApi.comments(id!),
    enabled: !!id,
  });
}

export function useTaskAttachments(id: string | null) {
  return useQuery({
    queryKey: queryKeys.tasks.attachments(id ?? ""),
    queryFn: () => tasksApi.attachments(id!),
    enabled: !!id,
  });
}

export function useTaskActivity(id: string | null) {
  return useQuery({
    queryKey: queryKeys.activity.task(id ?? ""),
    queryFn: () => activityApi.task(id!, { limit: 50 }),
    select: (page) => page.data,
    enabled: !!id,
  });
}

// ---------- writes ----------

/** Status change — optimistic, so a kanban drop or checkbox toggle moves instantly. */
export function useChangeTaskStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; status: TaskStatus }) => tasksApi.changeStatus(v.id, v.status),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: queryKeys.tasks.all });
      return { rollback: patchTaskEverywhere(qc, v.id, { status: v.status }) };
    },
    onError: (err, _v, ctx) => {
      ctx?.rollback();
      toast.error(errorMessage(err, "Couldn't change the status"));
    },
    onSettled: () => invalidateTaskWorld(qc),
  });
}

/** Field edits (title, description, priority, due date…) — optimistic. */
export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; patch: UpdateTaskInput; optimistic?: Partial<Task> }) =>
      tasksApi.update(v.id, v.patch),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: queryKeys.tasks.all });
      return { rollback: v.optimistic ? patchTaskEverywhere(qc, v.id, v.optimistic) : undefined };
    },
    onError: (err, _v, ctx) => {
      ctx?.rollback?.();
      toast.error(errorMessage(err, "Couldn't save the change"));
    },
    onSettled: () => invalidateTaskWorld(qc),
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => tasksApi.create(input),
    onSuccess: (task) => {
      qc.setQueryData(queryKeys.tasks.detail(task.id), task);
      toast.success("Task created");
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't create the task")),
    onSettled: () => invalidateTaskWorld(qc),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onSuccess: () => toast.success("Task deleted"),
    onError: (err) => toast.error(errorMessage(err, "Couldn't delete the task")),
    onSettled: () => invalidateTaskWorld(qc),
  });
}

export function useDuplicateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.duplicate(id),
    onSuccess: () => toast.success("Task duplicated"),
    onError: (err) => toast.error(errorMessage(err, "Couldn't duplicate the task")),
    onSettled: () => invalidateTaskWorld(qc),
  });
}

export function useAssignTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; userIds: string[] }) => tasksApi.assign(v.id, v.userIds),
    onError: (err) => toast.error(errorMessage(err, "Couldn't assign the task")),
    onSettled: () => invalidateTaskWorld(qc),
  });
}

export function useRateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; rateeId: string; quality: number }) =>
      tasksApi.rate(v.id, { rateeId: v.rateeId, quality: v.quality }),
    onSuccess: () => toast.success("Rating saved"),
    onError: (err) => toast.error(errorMessage(err, "Couldn't save the rating")),
    onSettled: () => invalidateTaskWorld(qc),
  });
}

export function useAddComment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { body: string; mentions?: string[] }) =>
      tasksApi.addComment(taskId, v.body, v.mentions),
    onError: (err) => toast.error(errorMessage(err, "Couldn't post the comment")),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tasks.comments(taskId) });
      invalidateTaskWorld(qc);
    },
  });
}

export function useDeleteComment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => tasksApi.deleteComment(taskId, commentId),
    onError: (err) => toast.error(errorMessage(err, "Couldn't delete the comment")),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tasks.comments(taskId) });
      invalidateTaskWorld(qc);
    },
  });
}

export function useUploadAttachment(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => tasksApi.uploadAttachment(taskId, file),
    onSuccess: (a) => toast.success(`Uploaded ${a.fileName}`),
    onError: (err) => toast.error(errorMessage(err, "Upload failed")),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tasks.attachments(taskId) });
      invalidateTaskWorld(qc);
    },
  });
}
