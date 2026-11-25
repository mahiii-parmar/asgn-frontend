import type { ReportFilters } from "@/types/api";
import type { TaskQuery } from "./tasks-api";

/** Every react-query key in one place, so invalidation can target whole groups. */
export const queryKeys = {
  currentOrg: ["org", "current"] as const,
  projects: {
    all: ["projects"] as const,
    list: () => ["projects", "list"] as const,
    detail: (id: string) => ["projects", "detail", id] as const,
    analytics: (id: string) => ["projects", "analytics", id] as const,
    files: (id: string) => ["projects", "files", id] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    lists: ["tasks", "list"] as const,
    list: (q: TaskQuery) => ["tasks", "list", q] as const,
    detail: (id: string) => ["tasks", "detail", id] as const,
    comments: (id: string) => ["tasks", "comments", id] as const,
    attachments: (id: string) => ["tasks", "attachments", id] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: (type: string | undefined) => ["notifications", "list", type ?? "all"] as const,
    unreadCount: ["notifications", "unread-count"] as const,
  },
  activity: {
    org: (limit: number) => ["activity", "org", limit] as const,
    task: (taskId: string) => ["activity", "task", taskId] as const,
    project: (projectId: string) => ["activity", "project", projectId] as const,
  },
  reports: {
    dashboard: ["reports", "dashboard"] as const,
    teamWorkload: ["reports", "team-workload"] as const,
    overview: (filters: ReportFilters) => ["reports", "overview", filters] as const,
  },
  orgMembers: ["org", "members"] as const,
  myOrganizations: ["me", "organizations"] as const,
  notificationPreferences: ["notifications", "preferences"] as const,
  billing: {
    plans: ["billing", "plans"] as const,
    subscription: ["billing", "subscription"] as const,
    invoices: ["billing", "invoices"] as const,
  },
  member: (userId: string) => ["org", "members", userId] as const,
  scorecards: (filters: ReportFilters) => ["reports", "scorecards", filters] as const,
  performanceTrend: (userId: string | undefined, days: number) =>
    ["reports", "performance-trend", userId ?? "org", days] as const,
};
