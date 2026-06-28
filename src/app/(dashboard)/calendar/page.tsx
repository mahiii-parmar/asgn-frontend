"use client";

import { useState, useMemo } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { PriorityIcon } from "@/components/shared/badge";
import { tasks } from "@/lib/mock-data";
import { PRIORITY_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState<"month" | "week" | "day">("month");

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((task) => {
      if (task.dueDate) {
        const key = format(new Date(task.dueDate), "yyyy-MM-dd");
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(task);
      }
    });
    return map;
  }, []);

  const selectedTasks = tasksByDate.get(format(selectedDate, "yyyy-MM-dd")) || [];
  const undatedTasks = tasks.filter((t) => !t.dueDate);

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Calendar" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Calendar</h1>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-700">
            {(["month", "week", "day"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "px-3 py-1.5 text-sm capitalize first:rounded-l-lg last:rounded-r-lg",
                  view === v ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30" : ""
                )}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))} aria-label="Previous month">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[140px] text-center">
              {format(currentDate, "MMMM yyyy")}
            </span>
            <Button variant="outline" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))} aria-label="Next month">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="grid grid-cols-7 gap-px mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px">
            {days.map((day) => {
              const dayTasks = tasksByDate.get(format(day, "yyyy-MM-dd")) || [];
              const isSelected = isSameDay(day, selectedDate);
              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    "min-h-[80px] p-1.5 text-left rounded-lg transition-colors border border-transparent",
                    !isSameMonth(day, currentDate) && "opacity-40",
                    isSelected && "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20",
                    isToday(day) && !isSelected && "bg-slate-50 dark:bg-slate-900",
                    "hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  )}
                >
                  <span className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs",
                    isToday(day) && "bg-indigo-600 text-white font-bold"
                  )}>
                    {format(day, "d")}
                  </span>
                  <div className="mt-1 space-y-0.5">
                    {dayTasks.slice(0, 2).map((task) => (
                      <div
                        key={task.id}
                        className={cn(
                          "text-[10px] px-1 py-0.5 rounded truncate text-white",
                          PRIORITY_CONFIG[task.priority].dot.replace("bg-", "bg-")
                        )}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <span className="text-[10px] text-muted-foreground">+{dayTasks.length - 2} more</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="font-semibold mb-3">{format(selectedDate, "EEEE, MMM d")}</h3>
            {selectedTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tasks due on this date</p>
            ) : (
              <div className="space-y-2">
                {selectedTasks.map((task) => (
                  <div key={task.id} className="rounded-lg border border-slate-100 p-3 dark:border-slate-700">
                    <p className="text-sm font-medium">{task.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <PriorityIcon priority={task.priority} showLabel />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <h3 className="font-semibold mb-3 text-sm">No Due Date</h3>
            <div className="space-y-2">
              {undatedTasks.slice(0, 3).map((task) => (
                <div key={task.id} className="text-sm p-2 rounded-lg bg-slate-50 dark:bg-slate-900 cursor-grab">
                  {task.title}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-emerald-50 p-3 dark:border-emerald-900/30 dark:bg-emerald-900/10">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Google Calendar synced ✓</p>
          </div>
        </div>
      </div>
    </div>
  );
}
