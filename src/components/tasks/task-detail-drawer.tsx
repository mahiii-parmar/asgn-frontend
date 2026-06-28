"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageSquare, Clock, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarGroup } from "@/components/shared/avatar";
import { PriorityIcon, StatusBadge } from "@/components/shared/badge";
import { StarRating } from "@/components/shared/star-rating";
import { PRIORITY_CONFIG, STATUS_CONFIG } from "@/lib/constants";
import { useTaskStore } from "@/stores";
import { formatRelativeTime } from "@/lib/utils";
import type { Priority, TaskStatus } from "@/types";

export function TaskDetailDrawer() {
  const { tasks, activeTaskId, isDetailDrawerOpen, setDetailDrawerOpen, setActiveTask, updateTask } =
    useTaskStore();
  const task = tasks.find((t) => t.id === activeTaskId);
  const [comment, setComment] = useState("");

  if (!task) return null;

  const handleClose = () => {
    setDetailDrawerOpen(false);
    setActiveTask(null);
  };

  return (
    <AnimatePresence>
      {isDetailDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
            onClick={handleClose}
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
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-xl px-6 py-4 dark:border-slate-700 dark:bg-slate-900/80">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Select
                  value={task.status}
                  onValueChange={(v) => updateTask(task.id, { status: v as TaskStatus })}
                >
                  <SelectTrigger className="w-auto">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                      <SelectItem key={key} value={key}>{config.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <StatusBadge status={task.status} />
              </div>
              <Button variant="ghost" size="icon" onClick={handleClose} aria-label="Close">
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-6 space-y-8 max-w-3xl">
              <Input
                defaultValue={task.title}
                className="text-xl font-semibold border-none shadow-none px-0 focus:ring-0"
                onBlur={(e) => updateTask(task.id, { title: e.target.value })}
                aria-label="Task title"
              />

              <section>
                <h3 className="text-sm font-semibold mb-2">Description</h3>
                <textarea
                  defaultValue={task.description}
                  className="w-full min-h-[100px] rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800 resize-y"
                  onBlur={(e) => updateTask(task.id, { description: e.target.value })}
                  aria-label="Task description"
                />
              </section>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <section>
                  <h3 className="text-sm font-semibold mb-2">Assignees</h3>
                  <AvatarGroup users={task.assignees} />
                </section>
                <section>
                  <h3 className="text-sm font-semibold mb-2">Priority</h3>
                  <Select
                    value={task.priority}
                    onValueChange={(v) => updateTask(task.id, { priority: v as Priority })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </section>
                <section>
                  <h3 className="text-sm font-semibold mb-2">Due Date</h3>
                  <Input
                    type="date"
                    defaultValue={task.dueDate?.split("T")[0]}
                    onChange={(e) => updateTask(task.id, { dueDate: e.target.value })}
                  />
                </section>
                <section>
                  <h3 className="text-sm font-semibold mb-2">Project</h3>
                  <p className="text-sm text-muted-foreground">{task.projectName}</p>
                </section>
              </div>

              {task.subtasks.length > 0 && (
                <section>
                  <h3 className="text-sm font-semibold mb-3">Subtasks</h3>
                  <div className="space-y-2">
                    {task.subtasks.map((sub) => (
                      <div key={sub.id} className="flex items-center gap-2">
                        <Checkbox checked={sub.completed} />
                        <span className={sub.completed ? "line-through text-muted-foreground text-sm" : "text-sm"}>
                          {sub.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {task.attachments.length > 0 && (
                <section>
                  <h3 className="text-sm font-semibold mb-3">Attachments</h3>
                  {task.attachments.map((file) => (
                    <div key={file.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                      <Paperclip className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{file.name}</span>
                      <span className="text-xs text-muted-foreground ml-auto">{file.size}</span>
                    </div>
                  ))}
                </section>
              )}

              {task.status === "done" && (
                <section>
                  <h3 className="text-sm font-semibold mb-2">Performance Rating</h3>
                  <StarRating value={task.rating} onChange={(v) => updateTask(task.id, { rating: v })} />
                </section>
              )}

              <section>
                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Activity
                </h3>
                <div className="space-y-4">
                  {task.comments.map((c) => (
                    <div key={c.id} className="flex gap-3">
                      <Avatar name={c.user.name} size="sm" />
                      <div>
                        <p className="text-sm">
                          <span className="font-medium">{c.user.name}</span>{" "}
                          <span className="text-muted-foreground">{formatRelativeTime(new Date(c.createdAt))}</span>
                        </p>
                        <p className="text-sm mt-1">{c.content}</p>
                      </div>
                    </div>
                  ))}
                  {task.activities.map((a) => (
                    <div key={a.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{a.user.name} {a.description}</span>
                      <span>· {formatRelativeTime(new Date(a.createdAt))}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <Input
                    placeholder="Add a comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="flex-1"
                  />
                  <Button size="sm" disabled={!comment.trim()}>Post</Button>
                </div>
              </section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
