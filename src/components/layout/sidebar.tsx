"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  CheckSquare,
  FolderOpen,
  Users,
  Calendar,
  BarChart2,
  Bell,
  Settings,
  ChevronLeft,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/constants";
import { useUIStore, useAuthStore } from "@/stores";
import { Avatar } from "@/components/shared/avatar";
import { useProjectList } from "@/hooks/use-org";
import { OrgSwitcher } from "./org-switcher";
import { useTheme } from "next-themes";
import { readAccessToken } from "@/lib/session";

const iconMap = {
  Home,
  CheckSquare,
  FolderOpen,
  Users,
  Calendar,
  BarChart2,
  Bell,
  Settings,
};

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { logout, user } = useAuthStore();
  const accessToken = useAuthStore((s) => s.accessToken);
  const isSuperAdmin = readAccessToken(accessToken)?.role === "super_admin";
  const projects = useProjectList();
  const { theme, setTheme } = useTheme();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-slate-100 bg-white transition-all duration-300 dark:border-slate-700 dark:bg-slate-900",
        sidebarCollapsed ? "w-16" : "w-60"
      )}
      aria-label="Main navigation"
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-100 dark:border-slate-700">
        {!sidebarCollapsed && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">
              A
            </div>
            <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">ASGN.IN</span>
          </Link>
        )}
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", sidebarCollapsed && "rotate-180")} />
        </button>
      </div>

      {!sidebarCollapsed && (
        <div className="px-3 py-3">
          <OrgSwitcher />
        </div>
      )}

      <nav className="flex-1 space-y-1 px-2 py-2 overflow-y-auto scrollbar-thin">
        {NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                  : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800",
                sidebarCollapsed && "justify-center px-2"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}

        {isSuperAdmin && (
          <Link
            href="/admin/organizations"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              pathname.startsWith("/admin/organizations")
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800",
              sidebarCollapsed && "justify-center px-2",
            )}
          >
            <Users className="h-5 w-5 shrink-0" />
            {!sidebarCollapsed && <span>Platform access</span>}
          </Link>
        )}

        {!sidebarCollapsed && (
          <div className="pt-4">
            <p className="px-3 text-xs font-semibold uppercase text-muted-foreground">Workspace</p>
            <div className="mt-2 space-y-0.5">
              {(projects.data ?? []).slice(0, 3).map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-indigo-100 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                    aria-hidden="true"
                  >
                    {project.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="truncate">{project.name}</span>
                </Link>
              ))}
              {projects.data?.length === 0 && (
                <p className="px-3 py-2 text-xs text-muted-foreground">No projects yet</p>
              )}
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-slate-100 p-3 dark:border-slate-700 space-y-2">
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800",
            sidebarCollapsed && "justify-center"
          )}
          aria-label="Toggle dark mode"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          {!sidebarCollapsed && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
        </button>

        <div className={cn("flex items-center gap-3", sidebarCollapsed && "justify-center")}>
          <Avatar name={user?.name ?? ""} src={user?.avatar ?? undefined} size="sm" showOnline isOnline />
          {!sidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          )}
          {!sidebarCollapsed && (
            <button
              onClick={logout}
              className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Logout"
            >
              <LogOut className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
