"use client";

import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";
import { GripVertical, Paperclip, ListChecks } from "lucide-react";
import { Avatar } from "@/components/shared/avatar";
import { PriorityIcon } from "@/components/shared/badge";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

interface TaskCardProps {
  task: Task;
  onClick?: (id: string) => void;
}

export const TaskCard = memo(function TaskCard({ task, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-xl border border-slate-100 bg-white p-3 shadow-sm cursor-pointer transition-all hover:shadow-md dark:border-slate-700 dark:bg-slate-800",
        isDragging && "opacity-50 shadow-lg ring-2 ring-indigo-500/30"
      )}
      onClick={() => onClick?.(task.id)}
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing"
          aria-label="Drag task"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <PriorityIcon priority={task.priority} />
            <p className="text-sm font-medium truncate">{task.title}</p>
          </div>
          {task.dueDate && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              {format(new Date(task.dueDate), "MMM d, yyyy")}
            </p>
          )}
          <div className="mt-2 flex items-center justify-between">
            <div className="flex -space-x-1">
              {task.assignees.slice(0, 2).map((a) => (
                <Avatar key={a.id} name={a.name} size="xs" className="ring-1 ring-white dark:ring-slate-800" />
              ))}
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              {task.subtasks.length > 0 && (
                <span className="flex items-center gap-0.5 text-xs">
                  <ListChecks className="h-3 w-3" />
                  {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length}
                </span>
              )}
              {task.attachments.length > 0 && (
                <span className="flex items-center gap-0.5 text-xs">
                  <Paperclip className="h-3 w-3" />
                  {task.attachments.length}
                </span>
              )}
              {task.storyPoints && (
                <span className="text-xs font-medium bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                  {task.storyPoints} SP
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
