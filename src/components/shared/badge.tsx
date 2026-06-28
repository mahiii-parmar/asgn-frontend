import { cn } from "@/lib/utils";
import { PRIORITY_CONFIG, STATUS_CONFIG } from "@/lib/constants";
import type { Priority, TaskStatus } from "@/types";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "priority" | "status" | "role";
  priority?: Priority;
  status?: TaskStatus;
  className?: string;
}

export function Badge({ children, variant = "default", priority, status, className }: BadgeProps) {
  let colorClass = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";

  if (variant === "priority" && priority) {
    colorClass = PRIORITY_CONFIG[priority].bg;
  } else if (variant === "status" && status) {
    colorClass = STATUS_CONFIG[status].bg;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colorClass,
        className
      )}
    >
      {children}
    </span>
  );
}

export function PriorityIcon({ priority, showLabel }: { priority: Priority; showLabel?: boolean }) {
  const config = PRIORITY_CONFIG[priority];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", config.dot)} aria-hidden="true" />
      {showLabel && <span className={cn("text-xs font-medium", config.color)}>{config.label}</span>}
    </span>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const config = STATUS_CONFIG[status];
  return <Badge variant="status" status={status}>{config.label}</Badge>;
}
