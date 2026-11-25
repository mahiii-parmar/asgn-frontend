import type { Priority, TaskStatus } from "@/types";

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string; dot: string }
> = {
  critical: {
    label: "Critical",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
    dot: "bg-rose-500",
  },
  high: {
    label: "High",
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
    dot: "bg-orange-500",
  },
  medium: {
    label: "Medium",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  low: {
    label: "Low",
    color: "text-slate-600 dark:text-slate-400",
    bg: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    dot: "bg-slate-400",
  },
};

export const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; color: string; bg: string; columnColor: string }
> = {
  not_started: {
    label: "Not Started",
    color: "text-slate-600 dark:text-slate-400",
    bg: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    columnColor: "border-slate-300 dark:border-slate-600",
  },
  in_progress: {
    label: "In Progress",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    columnColor: "border-blue-400 dark:border-blue-600",
  },
  review: {
    label: "Review",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    columnColor: "border-amber-400 dark:border-amber-600",
  },
  done: {
    label: "Done",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    columnColor: "border-emerald-400 dark:border-emerald-600",
  },
  closed: {
    label: "Closed",
    color: "text-slate-500 dark:text-slate-400",
    bg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
    columnColor: "border-slate-400 dark:border-slate-500",
  },
  cancelled: {
    label: "Cancelled",
    color: "text-slate-400 dark:text-slate-500",
    bg: "bg-slate-50 text-slate-500 line-through dark:bg-slate-800 dark:text-slate-500",
    columnColor: "border-slate-300 dark:border-slate-600",
  },
};

export const KANBAN_COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: "not_started", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "review", title: "In Review" },
  { id: "done", title: "Done" },
  { id: "closed", title: "Closed" },
];

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "Home" },
  { href: "/tasks", label: "My Tasks", icon: "CheckSquare" },
  { href: "/projects", label: "Projects", icon: "FolderOpen" },
  { href: "/team", label: "Team", icon: "Users" },
  { href: "/calendar", label: "Calendar", icon: "Calendar" },
  { href: "/reports", label: "Reports", icon: "BarChart2" },
  { href: "/inbox", label: "Inbox", icon: "Bell" },
  { href: "/settings", label: "Settings", icon: "Settings" },
] as const;

export const PRICING_PLANS = [
  {
    name: "Free",
    price: 0,
    annualPrice: 0,
    description: "For individuals getting started",
    features: ["Up to 3 projects", "5 team members", "Basic task management", "Mobile app access"],
    cta: "Start Free",
    highlighted: false,
  },
  {
    name: "Starter",
    price: 299,
    annualPrice: 239,
    description: "For small teams",
    features: ["Unlimited projects", "15 team members", "Kanban boards", "Calendar view", "Email support"],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Professional",
    price: 599,
    annualPrice: 479,
    description: "For growing businesses",
    features: ["Everything in Starter", "50 team members", "Reports & analytics", "Integrations", "Priority support"],
    cta: "Get Started",
    highlighted: true,
  },
  {
    name: "Business",
    price: 999,
    annualPrice: 799,
    description: "For operations teams",
    features: ["Everything in Pro", "Unlimited members", "SLA tracking", "Custom fields", "Dedicated manager"],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Enterprise",
    price: null,
    annualPrice: null,
    description: "For large organizations",
    features: ["Everything in Business", "SSO & SAML", "Audit logs", "Custom integrations", "24/7 support"],
    cta: "Contact Sales",
    highlighted: false,
  },
];

/** Display labels for backend member roles. */
export const MEMBER_ROLE_LABELS: Record<import("@/types/api").MemberRole, string> = {
  super_admin: "Super Admin",
  org_admin: "Admin",
  project_manager: "Project Manager",
  team_lead: "Team Lead",
  employee: "Member",
  client: "Client",
  freelancer: "Freelancer",
};

/** Roles an org admin can invite people as (super_admin is platform-level, never invited). */
export const INVITABLE_ROLES = [
  "employee",
  "team_lead",
  "project_manager",
  "org_admin",
  "freelancer",
  "client",
] as const;
