"use client";

import { Search, Bell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { SearchModal } from "@/components/shared/search-modal";
import { useUIStore, useTaskStore, useAuthStore } from "@/stores";
import { useUnreadCount } from "@/hooks/use-notifications";
import Link from "next/link";

export function Header() {
  const { searchOpen, setSearchOpen } = useUIStore();
  const { setCreateModalOpen } = useTaskStore();
  const user = useAuthStore((s) => s.user);
  const unreadCount = useUnreadCount().data ?? 0;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-100 bg-white/80 backdrop-blur-xl px-6 dark:border-slate-700 dark:bg-slate-900/80">
        <button
          onClick={() => setSearchOpen(true)}
          className="flex flex-1 max-w-md items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-muted-foreground hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
          aria-label="Open search"
        >
          <Search className="h-4 w-4" />
          <span className="hidden sm:inline">Search tasks, projects...</span>
          <kbd className="ml-auto hidden sm:inline-flex h-5 items-center rounded border border-slate-200 px-1.5 text-[10px] dark:border-slate-600">
            ⌘K
          </kbd>
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <Button onClick={() => setCreateModalOpen(true)} size="sm" className="hidden sm:flex">
            <Plus className="h-4 w-4" />
            Create Task
          </Button>
          <Button onClick={() => setCreateModalOpen(true)} size="icon" className="sm:hidden" aria-label="Create task">
            <Plus className="h-4 w-4" />
          </Button>

          <Link
            href="/inbox"
            className="relative rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
          >
            <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          <Link href="/settings" aria-label="User settings">
            <Avatar name={user?.name ?? ""} src={user?.avatar ?? undefined} size="sm" showOnline isOnline />
          </Link>
        </div>
      </header>

      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
