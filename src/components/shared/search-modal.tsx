"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Search, CheckSquare, FolderOpen, Users } from "lucide-react";
import { useOrgMembers, useProjectList } from "@/hooks/use-org";
import { useTasks } from "@/hooks/use-tasks";
import { cn } from "@/lib/utils";

interface SearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Result = { type: "task" | "project" | "user"; id: string; title: string; subtitle?: string; href: string };

const icons = { task: CheckSquare, project: FolderOpen, user: Users };

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(id);
  }, [query]);

  // Tasks are searched server-side; projects and people come from lists already cached for the app.
  const tasks = useTasks({ search: debounced, limit: 6 }, { enabled: open && debounced.length > 0 });
  const projects = useProjectList();
  const members = useOrgMembers();

  const q = debounced.toLowerCase();
  const results: Result[] = q
    ? [
        ...(tasks.data?.data ?? []).map((t) => ({
          type: "task" as const,
          id: t.id,
          title: t.title,
          subtitle: t.projectName,
          href: `/tasks?task=${t.id}`,
        })),
        ...(projects.data ?? [])
          .filter((p) => p.name.toLowerCase().includes(q))
          .slice(0, 5)
          .map((p) => ({ type: "project" as const, id: p.id, title: p.name, href: `/projects/${p.id}` })),
        ...(members.data ?? [])
          .filter((m) => m.user.name.toLowerCase().includes(q) || m.user.email.toLowerCase().includes(q))
          .slice(0, 5)
          .map((m) => ({
            type: "user" as const,
            id: m.user.id,
            title: m.user.name,
            subtitle: m.user.email,
            href: `/team/${m.user.id}`,
          })),
      ]
    : [];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  const go = (r: Result) => {
    onOpenChange(false);
    setQuery("");
    router.push(r.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[Math.min(selectedIndex, results.length - 1)]);
    }
  };

  const searching = debounced.length > 0 && tasks.isFetching;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 dark:border-slate-700">
          <Search className="h-5 w-5 text-muted-foreground" />
          <input
            className="flex-1 py-4 bg-transparent outline-none text-sm"
            placeholder="Search tasks, projects, people..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={onKeyDown}
            autoFocus
            aria-label="Global search"
          />
          <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-slate-200 px-1.5 text-[10px] text-muted-foreground dark:border-slate-600">
            ESC
          </kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2" role="listbox" aria-label="Search results">
          {q && results.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {searching ? "Searching…" : "No results found"}
            </p>
          )}
          {results.map((result, i) => {
            const Icon = icons[result.type];
            return (
              <button
                key={`${result.type}-${result.id}`}
                type="button"
                role="option"
                aria-selected={i === selectedIndex}
                onClick={() => go(result)}
                onMouseEnter={() => setSelectedIndex(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                  i === selectedIndex
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                    : "hover:bg-slate-50 dark:hover:bg-slate-700"
                )}
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{result.title}</span>
                {result.subtitle && (
                  <span className="truncate text-xs text-muted-foreground">{result.subtitle}</span>
                )}
                <span className="ml-auto shrink-0 text-xs capitalize text-muted-foreground">{result.type}</span>
              </button>
            );
          })}
          {!query && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Type to search tasks, projects, and team members
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
