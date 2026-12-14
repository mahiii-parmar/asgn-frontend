"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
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
import { useOrgMembers, useProjectList } from "@/hooks/use-org";
import { useCreateTask } from "@/hooks/use-tasks";
import { PRIORITY_CONFIG } from "@/lib/constants";
import { useTaskStore } from "@/stores";

const schema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().optional(),
  projectId: z.string().min(1, "Project is required"),
  priority: z.enum(["critical", "high", "medium", "low"]),
  dueDate: z.string().optional(),
  assigneeId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function CreateTaskModal() {
  const { isCreateModalOpen, setCreateModalOpen, createDefaults, openTask } = useTaskStore();
  const projects = useProjectList();
  const members = useOrgMembers();
  const create = useCreateTask();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { priority: "medium", projectId: "" },
  });
  const projectId = useWatch({ control, name: "projectId" });
  const priority = useWatch({ control, name: "priority" });
  const assigneeId = useWatch({ control, name: "assigneeId" });

  // Each time the modal opens: start clean, preselecting the caller's project (or the first one).
  const firstProjectId = projects.data?.[0]?.id ?? "";
  useEffect(() => {
    if (isCreateModalOpen) {
      reset({ priority: "medium", projectId: createDefaults.projectId ?? firstProjectId });
    }
  }, [isCreateModalOpen, createDefaults.projectId, firstProjectId, reset]);

  const submit = (then: "another" | "open") =>
    handleSubmit((data) =>
      create.mutate(
        {
          projectId: data.projectId,
          title: data.title,
          description: data.description || undefined,
          priority: data.priority,
          dueAt: data.dueDate ? new Date(`${data.dueDate}T23:59:00`).toISOString() : undefined,
          assigneeIds: data.assigneeId ? [data.assigneeId] : undefined,
        },
        {
          onSuccess: (task) => {
            if (then === "open") {
              setCreateModalOpen(false);
              openTask(task.id);
            } else {
              // keep the project + priority, clear the rest for the next task
              reset({ priority: data.priority, projectId: data.projectId });
            }
          },
        },
      ),
    );

  const noProjects = projects.data?.length === 0;

  return (
    <Dialog open={isCreateModalOpen} onOpenChange={(open) => setCreateModalOpen(open)}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Task</DialogTitle>
        </DialogHeader>
        {noProjects ? (
          <div className="space-y-4 text-sm">
            <p className="text-muted-foreground">Tasks belong to a project. Create a project first.</p>
            <Link
              href="/projects"
              onClick={() => setCreateModalOpen(false)}
              className="inline-flex text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Go to Projects →
            </Link>
          </div>
        ) : (
          <form onSubmit={submit("open")} className="space-y-4">
            <Input label="Title" error={errors.title?.message} {...register("title")} />
            <div>
              <label htmlFor="task-description" className="text-sm font-medium">
                Description
              </label>
              <textarea
                id="task-description"
                className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800 min-h-20"
                {...register("description")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Project</label>
                <Select value={projectId} onValueChange={(v) => setValue("projectId", v, { shouldValidate: true })}>
                  <SelectTrigger className="mt-1.5" aria-label="Project">
                    <SelectValue placeholder={projects.data ? "Select project" : "Loading…"} />
                  </SelectTrigger>
                  <SelectContent>
                    {(projects.data ?? []).map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.emoji} {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.projectId && (
                  <p className="mt-1 text-xs text-rose-600">{errors.projectId.message}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium">Priority</label>
                <Select value={priority} onValueChange={(v) => setValue("priority", v as FormData["priority"])}>
                  <SelectTrigger className="mt-1.5" aria-label="Priority">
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
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Due Date" type="date" {...register("dueDate")} />
              <div>
                <label className="text-sm font-medium">Assignee</label>
                <Select value={assigneeId ?? ""} onValueChange={(v) => setValue("assigneeId", v)}>
                  <SelectTrigger className="mt-1.5" aria-label="Assignee">
                    <SelectValue placeholder="Select assignee" />
                  </SelectTrigger>
                  <SelectContent>
                    {(members.data ?? []).map((m) => (
                      <SelectItem key={m.user.id} value={m.user.id}>
                        {m.user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="button" variant="secondary" loading={create.isPending} onClick={submit("another")}>
                Save & Create Another
              </Button>
              <Button type="submit" loading={create.isPending}>
                Save & Open
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
