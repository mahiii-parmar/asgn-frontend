"use client";

import { useState } from "react";
import { FolderOpen, Plus, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ProjectCard } from "@/components/projects/project-card";
import { CreateProjectDialog } from "@/components/projects/create-project-dialog";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/shared/empty-state";
import { useProjectList } from "@/hooks/use-org";
import { useSessionRole } from "@/hooks/use-team";
import { cn } from "@/lib/utils";

export default function ProjectsPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [createOpen, setCreateOpen] = useState(false);
  const projects = useProjectList();
  const role = useSessionRole();
  // Matches @Roles on POST /projects.
  const canCreate = !!role && ["org_admin", "project_manager", "team_lead"].includes(role);
  const list = projects.data ?? [];

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Projects" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-muted-foreground mt-1">
            {projects.data ? `${list.length} active project${list.length === 1 ? "" : "s"}` : " "}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setView("grid")}
              className={cn("p-2 rounded-l-lg", view === "grid" ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30" : "")}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={cn("p-2 rounded-r-lg", view === "list" ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30" : "")}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          {canCreate && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          )}
        </div>
      </div>

      {projects.isError ? (
        <ErrorState error={projects.error} onRetry={() => projects.refetch()} />
      ) : !projects.data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No projects yet"
          description="Projects group your team's tasks. Create one to get started."
          actionLabel={canCreate ? "New Project" : undefined}
          onAction={canCreate ? () => setCreateOpen(true) : undefined}
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((project) => (
            <ProjectCard key={project.id} project={project} view="list" />
          ))}
        </div>
      )}
      {canCreate && <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />}
    </div>
  );
}
