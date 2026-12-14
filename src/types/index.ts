export type Priority = "critical" | "high" | "medium" | "low";
export type TaskStatus =
  | "not_started"
  | "in_progress"
  | "review"
  | "done"
  | "closed"
  /** Backend-only terminal state — filterable, never a kanban column. */
  | "cancelled";
/** `on_hold` exists only in the mock data; the API uses active / archived / completed. */
export type ProjectStatus = "active" | "on_hold" | "archived" | "completed";
export type UserRole = "admin" | "manager" | "member" | "viewer";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  department: string;
  isOnline?: boolean;
  joinDate: string;
  performanceScore: number;
  tasksCompleted: number;
  onTimeRate: number;
  currentTasks: number;
}

/** The hydrated user embedded in API responses (actor, author, assignee…). `User` is a superset. */
export interface UserSummary {
  id: string;
  name: string;
  avatar?: string | null;
}

export interface Organization {
  id: string;
  name: string;
  logo?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  /** Display-only, derived client-side (not stored by the API). */
  emoji: string;
  /** Display-only, derived client-side (not stored by the API). */
  color: string;
  progress: number;
  taskCount: number;
  completedCount: number;
  dueDate: string | null;
  status: ProjectStatus;
  teamMembers: UserSummary[];
  owner: UserSummary | null;
  startDate: string | null;
  visibility: "public" | "private" | "team";
  teamId?: string | null;
  teamName?: string | null;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  user: UserSummary;
  content: string;
  createdAt: string;
  mentions?: string[];
}

export interface ActivityItem {
  id: string;
  /** First five are the original set; the rest come from project/org feeds (backend ACTIVITY_ACTIONS). */
  type:
    | "created"
    | "assigned"
    | "status_changed"
    | "commented"
    | "completed"
    | "updated"
    | "archived"
    | "removed"
    | "comment_removed"
    | "rated"
    | "attachment_added"
    | "attachment_removed"
    | "member_added"
    | "invited"
    | "joined"
    | "subscribed";
  /** null only on very old rows recorded without an actor. */
  user: UserSummary | null;
  /** Reads after the actor's name: `{user.name} {description}`. Never repeats the entity's name. */
  description: string;
  /** What the row is about — use with entityId/entityName to link rows in mixed feeds (dashboard, project tab). */
  entityType?: "task" | "project" | "team" | "organization" | "membership" | "invitation" | "subscription" | "comment";
  entityId?: string | null;
  entityName?: string | null;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignees: UserSummary[];
  priority: Priority;
  status: TaskStatus;
  dueDate?: string;
  projectId: string;
  projectName: string;
  tags: string[];
  estimatedHours?: number;
  actualHours?: number;
  /** Server-side counts — the drawer loads the comments/attachments themselves. */
  commentCount: number;
  attachmentCount: number;
  /** Blended rating per rated assignee (0–5). */
  ratings: { userId: string; score: number }[];
  /** Times the task regressed from review/done (rework). */
  reopenCount: number;
  // Mock-data-only fields (no API counterpart yet).
  subtasks?: Subtask[];
  attachments?: { id: string; name: string; size: string; type: string }[];
  dependencies?: { id: string; title: string; type: "blocked_by" | "waiting_for" }[];
  comments?: Comment[];
  activities?: ActivityItem[];
  rating?: number;
  storyPoints?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  type: "mention" | "task_update" | "reminder" | "general";
  /** null for system notifications (due-date reminders). */
  actor: UserSummary | null;
  /** Reads between the actor's name and the task title: `{actor.name} {message} {taskTitle}`. */
  message: string;
  /** Longer detail — comment text, status-change note, rating notes. */
  body?: string | null;
  taskId?: string | null;
  taskTitle?: string | null;
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalTasksToday: number;
  tasksCompleted: number;
  overdueTasks: number;
  pendingReview: number;
}
