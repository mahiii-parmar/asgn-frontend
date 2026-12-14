import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  floating?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, floating, id, ...props }, ref) => {
    const inputId = id || React.useId();
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === "password";
    const resolvedType = isPassword && showPassword ? "text" : type;

    const toggle = isPassword && (
      <button
        type="button"
        onClick={() => setShowPassword((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        aria-label={showPassword ? "Hide password" : "Show password"}
        tabIndex={-1}
      >
        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    );

    if (floating && label) {
      return (
        <div className="relative">
          <input
            type={resolvedType}
            id={inputId}
            className={cn(
              "peer w-full rounded-lg border border-slate-200 bg-white px-4 pt-6 pb-2 text-sm outline-none transition-colors",
              "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
              "dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
              "placeholder:text-transparent",
              isPassword && "pr-10",
              error && "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20",
              className
            )}
            placeholder={label}
            ref={ref}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            {...props}
          />
          <label
            htmlFor={inputId}
            className={cn(
              "absolute left-4 top-2 text-xs text-muted-foreground transition-all",
              "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm",
              "peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-indigo-600 dark:peer-focus:text-indigo-400"
            )}
          >
            {label}
          </label>
          {toggle}
          {error && (
            <p id={`${inputId}-error`} className="mt-1 text-xs text-rose-500" role="alert">
              {error}
            </p>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-1.5">
        {label && !floating && (
          <label htmlFor={inputId} className="text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            type={resolvedType}
            id={inputId}
            className={cn(
              "flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm",
              "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-colors",
              "dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
              "disabled:cursor-not-allowed disabled:opacity-50",
              isPassword && "pr-10",
              error && "border-rose-500",
              className
            )}
            ref={ref}
            aria-invalid={!!error}
            {...props}
          />
          {toggle}
        </div>
        {error && (
          <p className="text-xs text-rose-500" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
