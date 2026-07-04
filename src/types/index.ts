export type Priority = "critical" | "high" | "medium" | "low";
export type TaskStatus =
  | "not_started"
  | "in_progress"
  | "review"
  | "done"
  | "closed";
export type ProjectStatus = "active" | "on_hold" | "completed";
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

export interface Organization {
  id: string;
  name: string;
  logo?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  emoji: string;
  color: string;
  progress: number;
  taskCount: number;
  completedCount: number;
  dueDate: string;
  status: ProjectStatus;
  teamMembers: User[];
  owner: User;
  startDate: string;
  visibility: "public" | "private" | "team";
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  user: User;
  content: string;
  createdAt: string;
  mentions?: string[];
}

export interface ActivityItem {
  id: string;
  type: "created" | "assigned" | "status_changed" | "commented" | "completed";
  user: User;
  description: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignees: User[];
  priority: Priority;
  status: TaskStatus;
  dueDate?: string;
  projectId: string;
  projectName: string;
  tags: string[];
  estimatedHours?: number;
  actualHours?: number;
  subtasks: Subtask[];
  attachments: { id: string; name: string; size: string; type: string }[];
  dependencies: { id: string; title: string; type: "blocked_by" | "waiting_for" }[];
  comments: Comment[];
  activities: ActivityItem[];
  rating?: number;
  storyPoints?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  type: "mention" | "task_update" | "reminder" | "general";
  actor: User;
  message: string;
  taskId?: string;
  taskTitle?: string;
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalTasksToday: number;
  tasksCompleted: number;
  overdueTasks: number;
  pendingReview: number;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}