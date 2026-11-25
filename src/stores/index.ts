import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TaskView = "list" | "kanban" | "calendar" | "timeline";

/**
 * UI state for the task screens only — which task is open, selection,
 * filter/view, modal flags. Task data itself lives in react-query
 * (hooks/use-tasks.ts), never here.
 */
interface TaskStore {
  selectedTaskIds: string[];
  activeTaskId: string | null;
  isCreateModalOpen: boolean;
  isDetailDrawerOpen: boolean;
  /** Prefills for the create modal (e.g. "Add Task" inside a project). */
  createDefaults: { projectId?: string };
  filter: string;
  view: TaskView;
  /** Opens the detail drawer on a task. */
  openTask: (id: string) => void;
  closeTask: () => void;
  selectTask: (id: string) => void;
  deselectTask: (id: string) => void;
  clearSelection: () => void;
  setActiveTask: (id: string | null) => void;
  setCreateModalOpen: (open: boolean, defaults?: { projectId?: string }) => void;
  setDetailDrawerOpen: (open: boolean) => void;
  setFilter: (filter: string) => void;
  setView: (view: TaskView) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  selectedTaskIds: [],
  activeTaskId: null,
  isCreateModalOpen: false,
  isDetailDrawerOpen: false,
  createDefaults: {},
  filter: "all",
  view: "list",
  openTask: (id) => set({ activeTaskId: id, isDetailDrawerOpen: true }),
  closeTask: () => set({ activeTaskId: null, isDetailDrawerOpen: false }),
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
  setCreateModalOpen: (open, defaults) =>
    set({ isCreateModalOpen: open, createDefaults: open ? (defaults ?? {}) : {} }),
  setDetailDrawerOpen: (open) => set({ isDetailDrawerOpen: open }),
  setFilter: (filter) => set({ filter }),
  setView: (view) => set({ view }),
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

export { useAuthStore } from "./auth-store";
export type { AuthUser } from "./auth-store";
