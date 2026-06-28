import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  floating?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, floating, id, ...props }, ref) => {
    const inputId = id || React.useId();

    if (floating && label) {
      return (
        <div className="relative">
          <input
            type={type}
            id={inputId}
            className={cn(
              "peer w-full rounded-lg border border-slate-200 bg-white px-4 pt-6 pb-2 text-sm outline-none transition-colors",
              "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
              "dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
              "placeholder:text-transparent",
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
        <input
          type={type}
          id={inputId}
          className={cn(
            "flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm",
            "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-colors",
            "dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-rose-500",
            className
          )}
          ref={ref}
          aria-invalid={!!error}
          {...props}
        />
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
