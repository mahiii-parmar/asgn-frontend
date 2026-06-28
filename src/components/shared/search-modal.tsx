"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search, CheckSquare, FolderOpen, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { tasks, projects, users } from "@/lib/mock-data";
import Link from "next/link";

interface SearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const results = query
    ? [
        ...tasks
          .filter((t) => t.title.toLowerCase().includes(query.toLowerCase()))
          .map((t) => ({ type: "task" as const, id: t.id, title: t.title, href: `/tasks?task=${t.id}` })),
        ...projects
          .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
          .map((p) => ({ type: "project" as const, id: p.id, title: p.name, href: `/projects/${p.id}` })),
        ...users
          .filter((u) => u.name.toLowerCase().includes(query.toLowerCase()))
          .map((u) => ({ type: "user" as const, id: u.id, title: u.name, href: `/team/${u.id}` })),
      ]
    : [];

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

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

  const icons = { task: CheckSquare, project: FolderOpen, user: Users };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 dark:border-slate-700">
          <Search className="h-5 w-5 text-muted-foreground" />
          <input
            className="flex-1 py-4 bg-transparent outline-none text-sm"
            placeholder="Search tasks, projects, people..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            aria-label="Global search"
          />
          <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-slate-200 px-1.5 text-[10px] text-muted-foreground dark:border-slate-600">
            ESC
          </kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && query && (
            <p className="py-8 text-center text-sm text-muted-foreground">No results found</p>
          )}
          {results.map((result, i) => {
            const Icon = icons[result.type];
            return (
              <Link
                key={`${result.type}-${result.id}`}
                href={result.href}
                onClick={() => onOpenChange(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  i === selectedIndex
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                    : "hover:bg-slate-50 dark:hover:bg-slate-700"
                )}
              >
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span>{result.title}</span>
                <span className="ml-auto text-xs capitalize text-muted-foreground">{result.type}</span>
              </Link>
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
