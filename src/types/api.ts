/** Response shapes that only exist at the API boundary (the UI types live in ./index.ts). */

/** A paginated list — the backend flattens these fields onto the envelope. */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CurrentOrganization {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  timezone: string;
}

// ---------- Reports ----------

export type ReportPeriod = "last_30_days" | "last_90_days" | "this_quarter";

export interface ReportFilters {
  period?: ReportPeriod;
  /** Custom range (ISO dates, inclusive). Overrides `period`; send both or neither. */
  from?: string;
  to?: string;
  userId?: string;
  projectId?: string;
}

export type ReportExportFormat = "pdf" | "xlsx" | "csv";

export interface DashboardReport {
  totalTasksToday: number;
  tasksCompleted: number;
  overdueTasks: number;
  pendingReview: number;
  /** Last 7 calendar days, oldest first. */
  weeklyCompletion: { date: string; total: number; completed: number }[];
}

export interface TeamWorkloadItem {
  userId: string;
  name: string;
  activeTasks: number;
}

export interface FullReport {
  filters: {
    periodLabel: string;
    from: string;
    to: string;
    memberName: string | null;
    projectName: string | null;
  };
  completionRate: { date: string; rate: number; total: number; completed: number }[];
  productivity: { userId: string; name: string; assigned: number; completed: number }[];
  slaAdherence: {
    projectId: string;
    projectName: string;
    completedTasks: number;
    onTimeTasks: number;
    adherence: number | null;
  }[];
  overdueByTeam: { teamId: string | null; teamName: string; overdueCount: number }[];
  scorecards: {
    userId: string;
    name: string;
    teamName: string | null;
    tasksCompleted: number;
    onTimeRate: number;
    overallScore: number;
  }[];
}

/** Backend roles (`UserRole` enum). The UI's own `UserRole` in ./index.ts is the older mock set. */
export type MemberRole =
  | "super_admin"
  | "org_admin"
  | "project_manager"
  | "team_lead"
  | "employee"
  | "client"
  | "freelancer";

/** One row of `GET /orgs/members`. */
export interface OrgMember {
  /** Membership id (what PATCH/DELETE /orgs/members/:id take) — not the user id. */
  id: string;
  role: MemberRole;
  status: "active" | "invited" | "suspended" | string;
  teamId?: string | null;
  /** Shown as "Department". */
  teamName?: string | null;
  joinedAt?: string | null;
  user: { id: string; name: string; email: string; avatar?: string | null };
}

export interface InviteResult {
  invited: string[];
  skipped: { email: string; reason: string }[];
}

export type ScorecardRow = FullReport["scorecards"][number];

export interface PerformanceTrendPoint {
  date: string;
  /** null = nobody was rated that day (not a zero score). */
  avgScore: number | null;
}

/** Backend task statuses (raw `GET /tasks` rows — not yet the hydrated UI `Task`). */
export type BackendTaskStatus =
  | "assigned"
  | "in_progress"
  | "review"
  | "completed"
  | "closed"
  | "cancelled";
