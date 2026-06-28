"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PRIORITY_CONFIG } from "@/lib/constants";
import { projects, users } from "@/lib/mock-data";
import { useTaskStore } from "@/stores";
import { toast } from "sonner";
import type { Task } from "@/types";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  projectId: z.string().min(1, "Project is required"),
  priority: z.enum(["critical", "high", "medium", "low"]),
  dueDate: z.string().optional(),
  assigneeId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function CreateTaskModal() {
  const { isCreateModalOpen, setCreateModalOpen, addTask, setActiveTask, setDetailDrawerOpen } =
    useTaskStore();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { priority: "medium", projectId: projects[0].id },
  });

  const onSubmit = (data: FormData, openDetail?: boolean) => {
    const project = projects.find((p) => p.id === data.projectId)!;
    const assignee = users.find((u) => u.id === data.assigneeId);

    const newTask: Task = {
      id: `t${Date.now()}`,
      title: data.title,
      description: data.description || "",
      assignees: assignee ? [assignee] : [],
      priority: data.priority,
      status: "not_started",
      dueDate: data.dueDate,
      projectId: project.id,
      projectName: project.name,
      tags: [],
      subtasks: [],
      attachments: [],
      dependencies: [],
      comments: [],
      activities: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addTask(newTask);
    toast.success("Task created successfully");
    reset();

    if (openDetail) {
      setActiveTask(newTask.id);
      setDetailDrawerOpen(true);
      setCreateModalOpen(false);
    }
  };

  return (
    <Dialog open={isCreateModalOpen} onOpenChange={setCreateModalOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Task</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((data) => onSubmit(data))}
          className="space-y-4"
        >
          <Input label="Title" error={errors.title?.message} {...register("title")} />
          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea
              className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800 min-h-[80px]"
              {...register("description")}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Project</label>
              <Select
                value={watch("projectId")}
                onValueChange={(v) => setValue("projectId", v)}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.emoji} {p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Priority</label>
              <Select
                value={watch("priority")}
                onValueChange={(v) => setValue("priority", v as FormData["priority"])}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
                    <SelectItem key={key} value={key}>{config.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Due Date" type="date" {...register("dueDate")} />
            <div>
              <label className="text-sm font-medium">Assignee</label>
              <Select onValueChange={(v) => setValue("assigneeId", v)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="secondary"
              loading={isSubmitting}
              onClick={handleSubmit((data) => {
                onSubmit(data);
                setCreateModalOpen(false);
              })}
            >
              Save & Create Another
            </Button>
            <Button
              type="button"
              loading={isSubmitting}
              onClick={handleSubmit((data) => onSubmit(data, true))}
            >
              Save & Open
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
