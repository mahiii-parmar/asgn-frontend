
"use client";

import * as React from "react";
import { get, useFormContext } from "react-hook-form";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label?: string;
  error?: string;
  floating?: boolean;
}

const InputBox = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      error,
      floating,
      id,
      name,
      ...props
    },
    ref
  ) => {
    const inputId = id || React.useId();

    const form = useFormContext();

    const registerProps = form ? form.register(name) : {};

    const formError = form
      ? (get(form.formState.errors, name)?.message as string | undefined)
      : undefined;

    const errorMessage = error || formError;

    const input = (
      <input
        id={inputId}
        type={type}
        className={cn(
          floating
            ? "peer w-full rounded-lg border border-slate-200 bg-white px-4 pt-6 pb-2 text-sm outline-none transition-colors placeholder:text-transparent"
            : "flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition-colors",
          "focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
          "dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
          "disabled:cursor-not-allowed disabled:opacity-50",
          errorMessage &&
            "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20",
          className
        )}
        placeholder={floating ? label : props.placeholder}
        aria-invalid={!!errorMessage}
        aria-describedby={
          errorMessage ? `${inputId}-error` : undefined
        }
        {...registerProps}
        {...props}
        ref={(element) => {
          registerProps?.ref?.(element);

          if (typeof ref === "function") {
            ref(element);
          } else if (ref) {
            ref.current = element;
          }
        }}
      />
    );

    if (floating && label) {
      return (
        <div className="relative">
          {input}

          <label
            htmlFor={inputId}
            className={cn(
              "absolute left-4 top-2 text-xs text-muted-foreground transition-all",
              "peer-placeholder-shown:top-1/2",
              "peer-placeholder-shown:-translate-y-1/2",
              "peer-placeholder-shown:text-sm",
              "peer-focus:top-2",
              "peer-focus:translate-y-0",
              "peer-focus:text-xs",
              "peer-focus:text-indigo-600",
              "dark:peer-focus:text-indigo-400"
            )}
          >
            {label}
          </label>

          {errorMessage && (
            <p
              id={`${inputId}-error`}
              className="mt-1 text-xs text-rose-500"
            >
              {errorMessage}
            </p>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-foreground"
          >
            {label}
          </label>
        )}

        {input}

        {errorMessage && (
          <p
            id={`${inputId}-error`}
            className="text-xs text-rose-500"
          >
            {errorMessage}
          </p>
        )}
      </div>
    );
  }
);

InputBox.displayName = "InputBox";

export { InputBox };
