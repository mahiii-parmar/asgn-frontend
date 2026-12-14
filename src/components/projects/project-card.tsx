"use client";

import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { AvatarGroup } from "@/components/shared/avatar";
import { ProgressBar } from "@/components/shared/metric-card";
import { Badge } from "@/components/shared/badge";
import { cn } from "@/lib/utils";
import type { Project, ProjectStatus } from "@/types";

interface ProjectCardProps {
  project: Project;
  view?: "grid" | "list";
}

const statusLabels: Record<ProjectStatus, string> = {
  active: "Active",
  on_hold: "On Hold",
  archived: "Archived",
  completed: "Completed",
};

export function ProjectCard({ project, view = "grid" }: ProjectCardProps) {
  if (view === "list") {
    return (
      <Link
        href={`/projects/${project.id}`}
        className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-4 hover:shadow-sm transition-all dark:border-slate-700 dark:bg-slate-800"
      >
        <span className="text-2xl">{project.emoji}</span>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{project.name}</p>
          <p className="text-sm text-muted-foreground truncate">{project.description}</p>
        </div>
        <ProgressBar value={project.progress} className="w-32 hidden md:block" />
        <AvatarGroup users={project.teamMembers} size="xs" />
        <Badge>{statusLabels[project.status]}</Badge>
      </Link>
    );
  }

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-xl"
            style={{ backgroundColor: `${project.color}20` }}
          >
            {project.emoji}
          </div>
          <div>
            <h3 className="font-semibold group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {project.name}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-1">{project.description}</p>
          </div>
        </div>
        <button className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="Project options">
          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
      <ProgressBar value={project.progress} showLabel className="mt-4" />
      <div className="mt-4 flex items-center justify-between">
        <AvatarGroup users={project.teamMembers} size="xs" />
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{project.completedCount}/{project.taskCount} tasks</span>
          <Badge className={cn(
            project.status === "active" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
            (project.status === "on_hold" || project.status === "archived") && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
            project.status === "completed" && "bg-slate-100 text-slate-600"
          )}>
            {statusLabels[project.status]}
          </Badge>
        </div>
      </div>
    </Link>
  );
}
