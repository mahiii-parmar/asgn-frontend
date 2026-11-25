"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Copy, Download, MessageSquare, Paperclip, Trash2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarGroup } from "@/components/shared/avatar";
import { StatusBadge } from "@/components/shared/badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState, ListSkeleton, LoadingSkeleton } from "@/components/shared/empty-state";
import { StarRating } from "@/components/shared/star-rating";
import { useOrgMembers } from "@/hooks/use-org";
import { useSessionRole } from "@/hooks/use-team";
import {
  useAddComment,
  useAssignTask,
  useChangeTaskStatus,
  useDeleteComment,
  useDeleteTask,
  useDuplicateTask,
  useRateTask,
  useTask,
  useTaskActivity,
  useTaskAttachments,
  useTaskComments,
  useUpdateTask,
  useUploadAttachment,
} from "@/hooks/use-tasks";
import { PRIORITY_CONFIG, STATUS_CONFIG } from "@/lib/constants";
import { tasksApi } from "@/lib/tasks-api";
import { useAuthStore, useTaskStore } from "@/stores";
import { formatRelativeTime } from "@/lib/utils";
import type { Priority, Task, TaskStatus } from "@/types";

/** Roles the backend lets assign and rate tasks (`@Roles` on assign / rate). */
const MANAGER_ROLES = ["org_admin", "project_manager", "team_lead"];

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/** `<input type="date">` value ↔ ISO instant (end of that local day). */
const toDateInput = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-CA") : "");
const fromDateInput = (v: string) => new Date(`${v}T23:59:00`).toISOString();

export function TaskDetailDrawer() {
  const { activeTaskId, isDetailDrawerOpen, closeTask } = useTaskStore();
  const task = useTask(isDetailDrawerOpen ? activeTaskId : null);

  return (
    <AnimatePresence>
      {isDetailDrawerOpen && activeTaskId && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
            onClick={closeTask}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 z-50 h-full w-full sm:w-[70%] bg-white dark:bg-slate-900 shadow-2xl overflow-y-auto scrollbar-thin"
            role="dialog"
            aria-label="Task details"
          >
            {task.isError ? (
              <div className="p-6">
                <div className="flex justify-end">
                  <Button variant="ghost" size="icon" onClick={closeTask} aria-label="Close">
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <ErrorState error={task.error} onRetry={() => task.refetch()} />
              </div>
            ) : !task.data ? (
              <div className="p-6 space-y-4">
                <LoadingSkeleton className="h-8 w-1/2" />
                <LoadingSkeleton className="h-24 w-full" />
                <ListSkeleton count={3} />
              </div>
            ) : (
              // keyed by id so the uncontrolled inputs reset when another task opens
              <TaskDetail key={task.data.id} task={task.data} onClose={closeTask} />
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function TaskDetail({ task, onClose }: { task: Task; onClose: () => void }) {
  const role = useSessionRole();
  const me = useAuthStore((s) => s.user?.id);
  const isManager = !!role && MANAGER_ROLES.includes(role);

  const updateTask = useUpdateTask();
  const changeStatus = useChangeTaskStatus();
  const deleteTask = useDeleteTask();
  const duplicate = useDuplicateTask();
  const assign = useAssignTask();
  const rate = useRateTask();
  const members = useOrgMembers();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const save = (patch: Parameters<typeof tasksApi.update>[1], optimistic: Partial<Task>) =>
    updateTask.mutate({ id: task.id, patch, optimistic });

  const unassigned = (members.data ?? []).filter(
    (m) => !task.assignees.some((a) => a.id === m.user.id),
  );
  const ratingFor = (userId: string) => task.ratings.find((r) => r.userId === userId)?.score;

  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-xl px-6 py-4 dark:border-slate-700 dark:bg-slate-900/80">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Select
            value={task.status}
            onValueChange={(v) => changeStatus.mutate({ id: task.id, status: v as TaskStatus })}
          >
            <SelectTrigger className="w-auto" aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <SelectItem key={key} value={key}>
                  {config.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <StatusBadge status={task.status} />
          {task.reopenCount > 0 && (
            <span className="text-xs text-amber-600 dark:text-amber-400">
              Reopened {task.reopenCount}×
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Duplicate task"
            loading={duplicate.isPending}
            onClick={() => duplicate.mutate(task.id)}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Delete task" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-8 max-w-3xl">
        <Input
          defaultValue={task.title}
          className="text-xl font-semibold border-none shadow-none px-0 focus:ring-0"
          onBlur={(e) => {
            const title = e.target.value.trim();
            if (title && title !== task.title) save({ title }, { title });
          }}
          aria-label="Task title"
        />

        <section>
          <h3 className="text-sm font-semibold mb-2">Description</h3>
          <textarea
            defaultValue={task.description}
            placeholder="Add a description…"
            className="w-full min-h-[100px] rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800 resize-y"
            onBlur={(e) => {
              if (e.target.value !== task.description) {
                save({ description: e.target.value }, { description: e.target.value });
              }
            }}
            aria-label="Task description"
          />
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <section>
            <h3 className="text-sm font-semibold mb-2">Assignees</h3>
            <div className="flex items-center gap-3">
              {task.assignees.length ? (
                <AvatarGroup users={task.assignees} />
              ) : (
                <span className="text-sm text-muted-foreground">Unassigned</span>
              )}
              {isManager && unassigned.length > 0 && (
                <Select
                  value=""
                  onValueChange={(userId) => assign.mutate({ id: task.id, userIds: [userId] })}
                >
                  <SelectTrigger className="w-auto h-8 text-xs" aria-label="Add assignee">
                    <SelectValue placeholder="+ Add" />
                  </SelectTrigger>
                  <SelectContent>
                    {unassigned.map((m) => (
                      <SelectItem key={m.user.id} value={m.user.id}>
                        {m.user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            {task.assignees.length > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                {task.assignees.map((a) => a.name).join(", ")}
              </p>
            )}
          </section>
          <section>
            <h3 className="text-sm font-semibold mb-2">Priority</h3>
            <Select
              value={task.priority}
              onValueChange={(v) => save({ priority: v as Priority }, { priority: v as Priority })}
            >
              <SelectTrigger aria-label="Priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </section>
          <section>
            <h3 className="text-sm font-semibold mb-2">Due Date</h3>
            <Input
              type="date"
              defaultValue={toDateInput(task.dueDate)}
              onChange={(e) => {
                if (!e.target.value) return; // the API has no "clear due date" yet
                const dueAt = fromDateInput(e.target.value);
                save({ dueAt }, { dueDate: dueAt });
              }}
              aria-label="Due date"
            />
          </section>
          <section>
            <h3 className="text-sm font-semibold mb-2">Project</h3>
            <p className="text-sm text-muted-foreground">{task.projectName}</p>
          </section>
        </div>

        <AttachmentsSection taskId={task.id} />

        {task.status === "done" && task.assignees.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold mb-1">Performance Rating</h3>
            <p className="text-xs text-muted-foreground mb-3">
              {isManager
                ? "Rate the quality of the work. Timeliness and rework are added automatically."
                : "Ratings are given by managers."}
            </p>
            <div className="space-y-2">
              {task.assignees.map((a) => {
                const score = ratingFor(a.id);
                const canRate = isManager && a.id !== me;
                return (
                  <div key={a.id} className="flex items-center gap-3">
                    <Avatar name={a.name} src={a.avatar ?? undefined} size="xs" />
                    <span className="w-40 truncate text-sm">{a.name}</span>
                    <StarRating
                      value={score !== undefined ? Math.round(score) : 0}
                      readonly={!canRate}
                      onChange={
                        canRate ? (v) => rate.mutate({ id: task.id, rateeId: a.id, quality: v }) : undefined
                      }
                    />
                    {score !== undefined && (
                      <span className="text-xs text-muted-foreground">{score.toFixed(1)}/5</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <CommentsSection taskId={task.id} />
        <ActivitySection taskId={task.id} />
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this task?"
        description={`"${task.title}" will be removed for everyone in the organization.`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => deleteTask.mutate(task.id, { onSuccess: onClose })}
      />
    </>
  );
}

function AttachmentsSection({ taskId }: { taskId: string }) {
  const files = useTaskAttachments(taskId);
  const upload = useUploadAttachment(taskId);
  const input = useRef<HTMLInputElement>(null);

  const download = async (id: string) => {
    const { downloadUrl } = await tasksApi.attachmentDownload(taskId, id);
    if (downloadUrl) window.open(downloadUrl, "_blank", "noopener");
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Attachments</h3>
        <Button variant="ghost" size="sm" loading={upload.isPending} onClick={() => input.current?.click()}>
          <Upload className="h-4 w-4" /> Upload
        </Button>
        <input
          ref={input}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload.mutate(file);
            e.target.value = "";
          }}
        />
      </div>
      {files.isError ? (
        <ErrorState error={files.error} onRetry={() => files.refetch()} />
      ) : !files.data ? (
        <LoadingSkeleton className="h-12 w-full" />
      ) : files.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">No files yet.</p>
      ) : (
        <div className="space-y-2">
          {files.data.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => download(f.id)}
              className="flex w-full items-center gap-2 rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Paperclip className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm truncate">{f.fileName}</span>
              <span className="text-xs text-muted-foreground ml-auto">{formatBytes(f.sizeBytes)}</span>
              <Download className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function CommentsSection({ taskId }: { taskId: string }) {
  const comments = useTaskComments(taskId);
  const add = useAddComment(taskId);
  const remove = useDeleteComment(taskId);
  const me = useAuthStore((s) => s.user?.id);
  const [draft, setDraft] = useState("");

  const post = () => {
    const body = draft.trim();
    if (!body) return;
    add.mutate({ body }, { onSuccess: () => setDraft("") });
  };

  return (
    <section>
      <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
        <MessageSquare className="h-4 w-4" />
        Comments
      </h3>
      {comments.isError ? (
        <ErrorState error={comments.error} onRetry={() => comments.refetch()} />
      ) : !comments.data ? (
        <ListSkeleton count={2} />
      ) : comments.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">No comments yet.</p>
      ) : (
        <div className="space-y-4">
          {comments.data.map((c) => (
            <div key={c.id} className="group flex gap-3">
              <Avatar name={c.user.name} src={c.user.avatar ?? undefined} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium">{c.user.name}</span>{" "}
                  <span className="text-muted-foreground">{formatRelativeTime(new Date(c.createdAt))}</span>
                </p>
                <p className="text-sm mt-1 whitespace-pre-wrap">{c.content}</p>
              </div>
              {c.user.id === me && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100"
                  aria-label="Delete comment"
                  onClick={() => remove.mutate(c.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          post();
        }}
      >
        <Input
          placeholder="Add a comment..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="flex-1"
          aria-label="New comment"
        />
        <Button type="submit" size="sm" disabled={!draft.trim()} loading={add.isPending}>
          Post
        </Button>
      </form>
    </section>
  );
}

function ActivitySection({ taskId }: { taskId: string }) {
  const activity = useTaskActivity(taskId);
  return (
    <section>
      <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
        <Clock className="h-4 w-4" />
        Activity
      </h3>
      {activity.isError ? (
        <ErrorState error={activity.error} onRetry={() => activity.refetch()} />
      ) : !activity.data ? (
        <ListSkeleton count={2} />
      ) : activity.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">No activity yet.</p>
      ) : (
        <div className="space-y-2">
          {activity.data.map((a) => (
            <div key={a.id} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="font-medium text-foreground">{a.user?.name ?? "Someone"}</span> {a.description}
              </span>
              <span className="shrink-0">· {formatRelativeTime(new Date(a.createdAt))}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
