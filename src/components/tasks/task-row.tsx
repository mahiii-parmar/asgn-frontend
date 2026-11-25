"use client";

import { memo } from "react";
import { format, isPast, isToday } from "date-fns";
import { MessageSquare, MoreHorizontal, Paperclip } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar } from "@/components/shared/avatar";
import { PriorityIcon, StatusBadge } from "@/components/shared/badge";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

interface TaskRowProps {
  task: Task;
  selected?: boolean;
  onSelect?: (id: string) => void;
  onToggle?: (id: string) => void;
  onClick?: (id: string) => void;
}

export const TaskRow = memo(function TaskRow({
  task,
  selected,
  onSelect,
  onToggle,
  onClick,
}: TaskRowProps) {
  const finished = task.status === "done" || task.status === "closed" || task.status === "cancelled";
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && !finished;
  const isDueToday = task.dueDate && isToday(new Date(task.dueDate));

  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-4 py-3 transition-all hover:shadow-sm dark:border-slate-700 dark:bg-slate-800",
        selected && "ring-2 ring-indigo-500/50"
      )}
    >
      {onSelect && (
        <Checkbox
          checked={selected}
          onCheckedChange={() => onSelect(task.id)}
          aria-label={`Select ${task.title}`}
        />
      )}
      <Checkbox
        checked={task.status === "done"}
        onCheckedChange={() => onToggle?.(task.id)}
        aria-label={`Complete ${task.title}`}
      />
      <button
        className="flex-1 min-w-0 text-left"
        onClick={() => onClick?.(task.id)}
      >
        <p className={cn("text-sm font-medium truncate", finished && "line-through text-muted-foreground")}>
          {task.title}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-muted-foreground">{task.projectName}</span>
          {task.attachmentCount > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
              <Paperclip className="h-3 w-3" />
              {task.attachmentCount}
            </span>
          )}
          {task.commentCount > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
              <MessageSquare className="h-3 w-3" />
              {task.commentCount}
            </span>
          )}
        </div>
      </button>
      <div className="hidden sm:flex items-center gap-3">
        {task.assignees[0] && (
          <Avatar name={task.assignees[0].name} src={task.assignees[0].avatar ?? undefined} size="xs" />
        )}
        <PriorityIcon priority={task.priority} />
        <StatusBadge status={task.status} />
        {task.dueDate && (
          <span
            className={cn(
              "text-xs whitespace-nowrap",
              isOverdue ? "text-rose-500 font-medium" : isDueToday ? "text-amber-600" : "text-muted-foreground"
            )}
          >
            {format(new Date(task.dueDate), "MMM d")}
          </span>
        )}
      </div>
      <button
        className="opacity-0 group-hover:opacity-100 rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-700 transition-opacity"
        aria-label="Task options"
      >
        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
      </button>
    </div>
  );
});
