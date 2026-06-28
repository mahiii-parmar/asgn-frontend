import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Task, TaskStatus, Priority } from "@/types";
import { tasks as initialTasks } from "@/lib/mock-data";

interface TaskStore {
  tasks: Task[];
  selectedTaskIds: string[];
  activeTaskId: string | null;
  isCreateModalOpen: boolean;
  isDetailDrawerOpen: boolean;
  filter: string;
  view: "list" | "kanban" | "calendar" | "timeline";
  setTasks: (tasks: Task[]) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  toggleTaskComplete: (id: string) => void;
  deleteTask: (id: string) => void;
  selectTask: (id: string) => void;
  deselectTask: (id: string) => void;
  clearSelection: () => void;
  setActiveTask: (id: string | null) => void;
  setCreateModalOpen: (open: boolean) => void;
  setDetailDrawerOpen: (open: boolean) => void;
  setFilter: (filter: string) => void;
  setView: (view: "list" | "kanban" | "calendar" | "timeline") => void;
  addTask: (task: Task) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  tasks: initialTasks,
  selectedTaskIds: [],
  activeTaskId: null,
  isCreateModalOpen: false,
  isDetailDrawerOpen: false,
  filter: "all",
  view: "list",
  setTasks: (tasks) => set({ tasks }),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),
  updateTaskStatus: (id, status) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    })),
  toggleTaskComplete: (id) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "done" ? "not_started" : "done" }
          : t
      ),
    })),
  deleteTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
      selectedTaskIds: state.selectedTaskIds.filter((sid) => sid !== id),
    })),
  selectTask: (id) =>
    set((state) => ({
      selectedTaskIds: state.selectedTaskIds.includes(id)
        ? state.selectedTaskIds
        : [...state.selectedTaskIds, id],
    })),
  deselectTask: (id) =>
    set((state) => ({
      selectedTaskIds: state.selectedTaskIds.filter((sid) => sid !== id),
    })),
  clearSelection: () => set({ selectedTaskIds: [] }),
  setActiveTask: (id) => set({ activeTaskId: id }),
  setCreateModalOpen: (open) => set({ isCreateModalOpen: open }),
  setDetailDrawerOpen: (open) => set({ isDetailDrawerOpen: open }),
  setFilter: (filter) => set({ filter }),
  setView: (view) => set({ view }),
  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
}));

interface UIStore {
  sidebarCollapsed: boolean;
  darkMode: boolean;
  searchOpen: boolean;
  toggleSidebar: () => void;
  setDarkMode: (dark: boolean) => void;
  setSearchOpen: (open: boolean) => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      darkMode: false,
      searchOpen: false,
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setDarkMode: (dark) => set({ darkMode: dark }),
      setSearchOpen: (open) => set({ searchOpen: open }),
    }),
    { name: "asgn-ui" }
  )
);

interface AuthStore {
  isAuthenticated: boolean;
  user: { name: string; email: string } | null;
  login: (email: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      login: (email) =>
        set({
          isAuthenticated: true,
          user: { name: "Priya Sharma", email },
        }),
      logout: () => set({ isAuthenticated: false, user: null }),
    }),
    { name: "asgn-auth" }
  )
);

interface NotificationStore {
  notifications: import("@/types").Notification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  dismiss: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  notifications: [],
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),
  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),
  dismiss: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
