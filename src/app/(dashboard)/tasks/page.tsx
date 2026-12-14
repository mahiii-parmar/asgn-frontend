"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { addDays, differenceInCalendarDays, endOfDay, format, startOfDay } from "date-fns";
import { Calendar, CheckSquare, GanttChart, LayoutGrid, List, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/empty-state";
import { TaskRow } from "@/components/tasks/task-row";
import { KanbanBoard } from "@/components/tasks/kanban-board";
import { useOrgMembers, useProjectList } from "@/hooks/use-org";
import { useAssignTask, useChangeTaskStatus, useDeleteTask, useTasks, useUpdateTask } from "@/hooks/use-tasks";
import { STATUS_CONFIG } from "@/lib/constants";
import type { TaskQuery } from "@/lib/tasks-api";
import { useAuthStore, useTaskStore, type TaskView } from "@/stores";
import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types";

const PAGE_LIMIT = 100;

const filters = [
  { id: "all", label: "All" },
  { id: "my", label: "My Tasks" },
  { id: "assigned", label: "Assigned by Me" },
  { id: "overdue", label: "Overdue" },
  { id: "today", label: "Due Today" },
];

const views: { id: TaskView; icon: typeof List; label: string }[] = [
  { id: "list", icon: List, label: "List" },
  { id: "kanban", icon: LayoutGrid, label: "Kanban" },
  { id: "calendar", icon: Calendar, label: "Calendar" },
  { id: "timeline", icon: GanttChart, label: "Timeline" },
];

/** Turns the filter chip into API filters. */
function filterQuery(filter: string, me: string | undefined): TaskQuery {
  switch (filter) {
    case "my":
      return { assigneeId: me };
    case "assigned":
      return { assignedById: me };
    case "overdue":
      return { overdue: true, sort: "dueAt:asc" };
    case "today":
      return {
        dueFrom: startOfDay(new Date()).toISOString(),
        dueTo: endOfDay(new Date()).toISOString(),
        sort: "dueAt:asc",
      };
    default:
      return {};
  }
}

/** Opens the drawer for `/tasks?task=<id>` links (inbox, search, team profile). */
function OpenTaskFromUrl() {
  const taskId = useSearchParams().get("task");
  const openTask = useTaskStore((s) => s.openTask);
  useEffect(() => {
    if (taskId) openTask(taskId);
  }, [taskId, openTask]);
  return null;
}

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

export default function TasksPage() {
  const {
    filter,
    view,
    setFilter,
    setView,
    selectedTaskIds,
    selectTask,
    deselectTask,
    clearSelection,
    openTask,
    setCreateModalOpen,
  } = useTaskStore();
  const me = useAuthStore((s) => s.user?.id);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search.trim(), 300);

  const query: TaskQuery = useMemo(
    () => ({ ...filterQuery(filter, me), search: debouncedSearch || undefined, limit: PAGE_LIMIT }),
    [filter, me, debouncedSearch],
  );
  const tasks = useTasks(query);
  const changeStatus = useChangeTaskStatus();
  const updateTask = useUpdateTask();
  const assign = useAssignTask();
  const deleteTask = useDeleteTask();
  const members = useOrgMembers();
  const projects = useProjectList();
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const list = tasks.data?.data ?? [];
  const toggleComplete = (id: string) => {
    const t = list.find((x) => x.id === id);
    if (t) changeStatus.mutate({ id, status: t.status === "done" ? "not_started" : "done" });
  };
  const bulk = (fn: (id: string) => void) => {
    selectedTaskIds.forEach(fn);
    clearSelection();
  };

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <OpenTaskFromUrl />
      </Suspense>
      <Breadcrumb items={[{ label: "Tasks" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Tasks</h1>
        <div className="flex items-center gap-2">
          {views.map((v) => (
            <Button
              key={v.id}
              variant={view === v.id ? "default" : "outline"}
              size="sm"
              onClick={() => setView(v.id)}
              aria-label={v.label}
            >
              <v.icon className="h-4 w-4" />
              <span className="hidden sm:inline ml-1">{v.label}</span>
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-50 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search tasks"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                filter === f.id
                  ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        {tasks.data && (
          <span className="text-xs text-muted-foreground ml-auto">
            {tasks.data.total > list.length
              ? `Showing ${list.length} of ${tasks.data.total}`
              : `${tasks.data.total} task${tasks.data.total === 1 ? "" : "s"}`}
          </span>
        )}
      </div>

      {selectedTaskIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 px-4 py-3">
          <span className="text-sm font-medium">{selectedTaskIds.length} selected</span>
          <Select value="" onValueChange={(userId) => bulk((id) => assign.mutate({ id, userIds: [userId] }))}>
            <SelectTrigger className="w-auto h-8 text-xs" aria-label="Assign selected">
              <SelectValue placeholder="Assign" />
            </SelectTrigger>
            <SelectContent>
              {(members.data ?? []).map((m) => (
                <SelectItem key={m.user.id} value={m.user.id}>{m.user.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value="" onValueChange={(s) => bulk((id) => changeStatus.mutate({ id, status: s as TaskStatus }))}>
            <SelectTrigger className="w-auto h-8 text-xs" aria-label="Change status of selected">
              <SelectValue placeholder="Change Status" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_CONFIG).map(([key, c]) => (
                <SelectItem key={key} value={key}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value=""
            onValueChange={(projectId) =>
              bulk((id) => updateTask.mutate({ id, patch: { projectId } }))
            }
          >
            <SelectTrigger className="w-auto h-8 text-xs" aria-label="Move selected to project">
              <SelectValue placeholder="Move" />
            </SelectTrigger>
            <SelectContent>
              {(projects.data ?? []).map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" variant="destructive" onClick={() => setConfirmBulkDelete(true)}>
            Delete
          </Button>
          <Button size="sm" variant="ghost" onClick={clearSelection} className="ml-auto">Clear</Button>
        </div>
      )}

      {tasks.isError && !tasks.data ? (
        <ErrorState error={tasks.error} onRetry={() => tasks.refetch()} />
      ) : !tasks.data ? (
        <ListSkeleton count={6} />
      ) : (
        <div className={cn("transition-opacity", tasks.isPlaceholderData && "opacity-60")}>
          {view === "list" &&
            (list.length === 0 ? (
              <EmptyState
                icon={CheckSquare}
                title={debouncedSearch || filter !== "all" ? "No matching tasks" : "No tasks yet"}
                description={
                  debouncedSearch || filter !== "all"
                    ? "Try a different filter or search."
                    : "Create your first task to get started."
                }
                actionLabel="Create Task"
                onAction={() => setCreateModalOpen(true)}
              />
            ) : (
              <div className="space-y-2">
                {list.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    selected={selectedTaskIds.includes(task.id)}
                    onSelect={(id) => (selectedTaskIds.includes(id) ? deselectTask(id) : selectTask(id))}
                    onToggle={toggleComplete}
                    onClick={openTask}
                  />
                ))}
              </div>
            ))}

          {view === "kanban" && (
            <KanbanBoard
              tasks={list}
              onTaskClick={openTask}
              onStatusChange={(id, status) => changeStatus.mutate({ id, status })}
              onAddTask={() => setCreateModalOpen(true)}
            />
          )}

          {view === "calendar" && (
            <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">Calendar View</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Tasks by due date live on the{" "}
                <Link href="/calendar" className="text-indigo-600 hover:underline dark:text-indigo-400">
                  Calendar page
                </Link>
                .
              </p>
            </div>
          )}

          {view === "timeline" && <Timeline tasks={list} onTaskClick={openTask} />}
        </div>
      )}

      <ConfirmDialog
        open={confirmBulkDelete}
        onOpenChange={setConfirmBulkDelete}
        title={`Delete ${selectedTaskIds.length} task${selectedTaskIds.length === 1 ? "" : "s"}?`}
        description="They'll be removed for everyone in the organization."
        confirmLabel="Delete"
        destructive
        onConfirm={() => bulk((id) => deleteTask.mutate(id))}
      />
    </div>
  );
}

const TIMELINE_DAYS = 14;

/** Tasks due in the next two weeks, drawn from creation (or today) to their due date. */
function Timeline({
  tasks,
  onTaskClick,
}: {
  tasks: import("@/types").Task[];
  onTaskClick: (id: string) => void;
}) {
  const start = startOfDay(new Date());
  const days = Array.from({ length: TIMELINE_DAYS }, (_, i) => addDays(start, i));
  const rows = tasks
    .filter((t) => {
      if (!t.dueDate) return false;
      const d = differenceInCalendarDays(new Date(t.dueDate), start);
      return d >= 0 && d < TIMELINE_DAYS;
    })
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 15);

  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-muted-foreground dark:border-slate-700 dark:bg-slate-800">
        Nothing due in the next {TIMELINE_DAYS} days for this filter.
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 overflow-x-auto">
      <div className="min-w-200">
        <div className="grid grid-cols-[180px_1fr]">
          <div className="border-b border-slate-200 dark:border-slate-700 p-2 font-medium text-sm">Task</div>
          <div className="border-b border-slate-200 dark:border-slate-700 p-2 flex text-xs text-muted-foreground">
            {days.map((d) => (
              <span key={d.toISOString()} className="flex-1 text-center">{format(d, "MMM d")}</span>
            ))}
          </div>
          {rows.map((task) => {
            const from = Math.max(0, differenceInCalendarDays(new Date(task.createdAt), start));
            const to = differenceInCalendarDays(new Date(task.dueDate!), start);
            const left = (from / TIMELINE_DAYS) * 100;
            const width = (Math.max(1, to - from + 1) / TIMELINE_DAYS) * 100;
            return (
              <div key={task.id} className="contents">
                <div className="border-b border-slate-100 dark:border-slate-800 p-3 text-sm truncate">
                  {task.assignees[0]?.name.split(" ")[0] ?? "Unassigned"}
                </div>
                <div className="border-b border-slate-100 dark:border-slate-800 p-3 relative h-12">
                  <button
                    type="button"
                    onClick={() => onTaskClick(task.id)}
                    className={cn(
                      "absolute top-3 h-6 rounded-md text-white text-xs flex items-center px-2 truncate",
                      task.status === "done" ? "bg-emerald-500/80" : "bg-indigo-500/80"
                    )}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`${task.title} — due ${format(new Date(task.dueDate!), "MMM d")}`}
                  >
                    {task.title}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
