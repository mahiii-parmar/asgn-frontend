"use client";

import { useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useState } from "react";
import { Plus } from "lucide-react";
import { TaskCard } from "./task-card";
import { Button } from "@/components/ui/button";
import { KANBAN_COLUMNS, STATUS_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types";

/** A column body that accepts drops even when it has no cards (the column id is the target). */
function ColumnDropZone({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn("space-y-2 p-2 min-h-[200px] rounded-xl transition-colors", isOver && "bg-indigo-50/60 dark:bg-indigo-900/20")}
    >
      {children}
    </div>
  );
}

interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick?: (id: string) => void;
  /** Called when a card is dropped in another column. */
  onStatusChange: (id: string, status: TaskStatus) => void;
  /** "Add Task" under a column. */
  onAddTask?: () => void;
}

export function KanbanBoard({ tasks, onTaskClick, onStatusChange, onAddTask }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const columns = useMemo(() => {
    return KANBAN_COLUMNS.map((col) => ({
      ...col,
      tasks: tasks.filter((t) => t.status === col.id),
    }));
  }, [tasks]);

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    let newStatus: TaskStatus | undefined;
    if (KANBAN_COLUMNS.some((c) => c.id === overId)) {
      newStatus = overId as TaskStatus;
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      if (overTask) newStatus = overTask.status;
    }

    const current = tasks.find((t) => t.id === taskId)?.status;
    if (newStatus && newStatus !== current) {
      onStatusChange(taskId, newStatus);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
        {columns.map((column) => (
          <div
            key={column.id}
            className={cn(
              "flex-shrink-0 w-72 rounded-2xl border-t-4 bg-slate-50/50 dark:bg-slate-800/50",
              STATUS_CONFIG[column.id].columnColor
            )}
          >
            <div className="flex items-center justify-between p-3">
              <div>
                <h3 className="text-sm font-semibold">{column.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {column.tasks.length} task{column.tasks.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            <SortableContext items={column.tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              <ColumnDropZone id={column.id}>
                {column.tasks.map((task) => (
                  <TaskCard key={task.id} task={task} onClick={onTaskClick} />
                ))}
              </ColumnDropZone>
            </SortableContext>
            <div className="p-2">
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={onAddTask}>
                <Plus className="h-4 w-4" />
                Add Task
              </Button>
            </div>
          </div>
        ))}
      </div>
      <DragOverlay>
        {activeTask && <TaskCard task={activeTask} />}
      </DragOverlay>
    </DndContext>
  );
}
