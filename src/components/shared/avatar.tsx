import { cn, getInitials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  src?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showOnline?: boolean;
  isOnline?: boolean;
  className?: string;
}

const sizeClasses = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

const dotSizes = {
  xs: "h-1.5 w-1.5 border",
  sm: "h-2 w-2 border",
  md: "h-2.5 w-2.5 border-2",
  lg: "h-3 w-3 border-2",
  xl: "h-3.5 w-3.5 border-2",
};

export function Avatar({
  name,
  src,
  size = "md",
  showOnline,
  isOnline,
  className,
}: AvatarProps) {
  return (
    <div className={cn("relative inline-flex shrink-0", className)}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn("rounded-full object-cover", sizeClasses[size])}
        />
      ) : (
        <div
          className={cn(
            "rounded-full bg-indigo-100 text-indigo-700 font-medium flex items-center justify-center",
            "dark:bg-indigo-900/50 dark:text-indigo-300",
            sizeClasses[size]
          )}
          aria-label={name}
        >
          {getInitials(name)}
        </div>
      )}
      {showOnline && (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-full border-white dark:border-slate-800",
            isOnline ? "bg-emerald-500" : "bg-slate-400",
            dotSizes[size]
          )}
          aria-label={isOnline ? "Online" : "Offline"}
        />
      )}
    </div>
  );
}

interface AvatarGroupProps {
  users: { name: string; avatar?: string | null }[];
  max?: number;
  size?: AvatarProps["size"];
}

export function AvatarGroup({ users, max = 4, size = "sm" }: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const remaining = users.length - max;

  return (
    <div className="flex -space-x-2">
      {visible.map((user, i) => (
        <Avatar
          key={i}
          name={user.name}
          src={user.avatar ?? undefined}
          size={size}
          className="ring-2 ring-white dark:ring-slate-800"
        />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            "rounded-full bg-slate-200 text-slate-600 font-medium flex items-center justify-center ring-2 ring-white dark:ring-slate-800 dark:bg-slate-700 dark:text-slate-300",
            sizeClasses[size]
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}
