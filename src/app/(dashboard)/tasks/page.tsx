"use client";

import { useMemo } from "react";
import { LayoutGrid, List, Calendar, GanttChart, Filter, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { TaskRow } from "@/components/tasks/task-row";
import { KanbanBoard } from "@/components/tasks/kanban-board";
import { useTaskStore } from "@/stores";
import { cn } from "@/lib/utils";
import { isPast, isToday } from "date-fns";
import { currentUser } from "@/lib/mock-data";

const filters = [
  { id: "all", label: "All" },
  { id: "my", label: "My Tasks" },
  { id: "assigned", label: "Assigned by Me" },
  { id: "overdue", label: "Overdue" },
  { id: "today", label: "Due Today" },
];

const views = [
  { id: "list" as const, icon: List, label: "List" },
  { id: "kanban" as const, icon: LayoutGrid, label: "Kanban" },
  { id: "calendar" as const, icon: Calendar, label: "Calendar" },
  { id: "timeline" as const, icon: GanttChart, label: "Timeline" },
];

export default function TasksPage() {
  const {
    tasks,
    filter,
    view,
    setFilter,
    setView,
    selectedTaskIds,
    selectTask,
    deselectTask,
    clearSelection,
    toggleTaskComplete,
    setActiveTask,
    setDetailDrawerOpen,
    deleteTask,
  } = useTaskStore();

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filter === "my") return t.assignees.some((a) => a.id === currentUser.id);
      if (filter === "overdue") return t.dueDate && isPast(new Date(t.dueDate)) && t.status !== "done";
      if (filter === "today") return t.dueDate && isToday(new Date(t.dueDate));
      return true;
    });
  }, [tasks, filter]);

  const handleTaskClick = (id: string) => {
    setActiveTask(id);
    setDetailDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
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
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search tasks..." className="pl-9" />
        </div>
        <Button variant="outline" size="sm">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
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
      </div>

      {selectedTaskIds.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 px-4 py-3">
          <span className="text-sm font-medium">{selectedTaskIds.length} selected</span>
          <Button size="sm" variant="outline">Assign</Button>
          <Button size="sm" variant="outline">Change Status</Button>
          <Button size="sm" variant="outline">Move</Button>
          <Button size="sm" variant="destructive" onClick={() => selectedTaskIds.forEach(deleteTask)}>
            Delete
          </Button>
          <Button size="sm" variant="ghost" onClick={clearSelection} className="ml-auto">Clear</Button>
        </div>
      )}

      {view === "list" && (
        <div className="space-y-2">
          {filteredTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              selected={selectedTaskIds.includes(task.id)}
              onSelect={(id) =>
                selectedTaskIds.includes(id) ? deselectTask(id) : selectTask(id)
              }
              onToggle={toggleTaskComplete}
              onClick={handleTaskClick}
            />
          ))}
        </div>
      )}

      {view === "kanban" && <KanbanBoard onTaskClick={handleTaskClick} />}

      {view === "calendar" && (
        <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-800">
          <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">Calendar View</h3>
          <p className="text-sm text-muted-foreground mt-2">Tasks displayed on calendar by due date. Switch to the Calendar page for full view.</p>
        </div>
      )}

      {view === "timeline" && (
        <div className="rounded-2xl border border-slate-100 bg-white p-8 dark:border-slate-700 dark:bg-slate-800 overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-[150px_1fr] gap-0">
              <div className="border-b border-slate-200 dark:border-slate-700 p-2 font-medium text-sm">Team Member</div>
              <div className="border-b border-slate-200 dark:border-slate-700 p-2 flex gap-4 text-xs text-muted-foreground">
                {["Jun 24", "Jun 25", "Jun 26", "Jun 27", "Jun 28", "Jun 29", "Jun 30"].map((d) => (
                  <span key={d} className="flex-1 text-center">{d}</span>
                ))}
              </div>
              {filteredTasks.slice(0, 4).map((task, i) => (
                <div key={task.id} className="contents">
                  <div className="border-b border-slate-100 dark:border-slate-800 p-3 text-sm">
                    {task.assignees[0]?.name.split(" ")[0] || "Unassigned"}
                  </div>
                  <div className="border-b border-slate-100 dark:border-slate-800 p-3 relative h-12">
                    <div
                      className="absolute top-3 h-6 rounded-md bg-indigo-500/80 text-white text-xs flex items-center px-2 truncate"
                      style={{ left: `${(i + 1) * 12}%`, width: `${20 + i * 5}%` }}
                    >
                      {task.title}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
