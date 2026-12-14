"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCreateProject } from "@/hooks/use-projects";

type Visibility = "public" | "private" | "team";

const VISIBILITY_HELP: Record<Visibility, string> = {
  private: "Only project members",
  team: "Members of the project's team",
  public: "Everyone in the organization",
};

export function CreateProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const create = useCreateProject();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const datesInvalid = !!startDate && !!dueDate && dueDate < startDate;

  const close = (next: boolean) => {
    if (!next) {
      setName("");
      setDescription("");
      setVisibility("private");
      setStartDate("");
      setDueDate("");
    }
    onOpenChange(next);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || datesInvalid) return;
    create.mutate(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        // "team" visibility needs a team id — the dialog doesn't pick one yet, so it's not offered.
        visibility,
        startDate: startDate || undefined,
        dueDate: dueDate || undefined,
      },
      {
        onSuccess: (p) => {
          close(false);
          router.push(`/projects/${p.id}`);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>You&apos;ll be added as the project manager.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <div>
            <label htmlFor="project-description" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800 min-h-20"
            />
          </div>
          <div>
            <label htmlFor="project-visibility" className="text-sm font-medium">
              Visibility
            </label>
            <select
              id="project-visibility"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as Visibility)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="private">Private — {VISIBILITY_HELP.private}</option>
              <option value="public">Public — {VISIBILITY_HELP.public}</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <Input
              label="Due date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              error={datesInvalid ? "Due date is before the start date" : undefined}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={create.isPending} disabled={!name.trim() || datesInvalid}>
              Create project
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
