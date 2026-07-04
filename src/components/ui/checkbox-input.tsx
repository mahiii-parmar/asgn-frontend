
"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { Controller, get, useFormContext } from "react-hook-form";
import { cn } from "@/lib/utils";

export interface CheckboxProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
    "checked" | "defaultChecked" | "onCheckedChange"
  > {
  name: string;
  label?: string;
  error?: string;
}

const CustomCheckbox = React.forwardRef<
  React.ComponentRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, name, label, error, id, ...props }, ref) => {
  const inputId = id || React.useId();

  const form = useFormContext();

  // Works without FormProvider
  if (!form) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center space-x-2">
          <CheckboxPrimitive.Root
            ref={ref}
            id={inputId}
            className={cn(
              "peer h-4 w-4 shrink-0 rounded border border-slate-300 ring-offset-background",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 data-[state=checked]:text-white",
              "dark:border-slate-600",
              className
            )}
            {...props}
          >
            <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
              <Check className="h-3 w-3" />
            </CheckboxPrimitive.Indicator>
          </CheckboxPrimitive.Root>

          {label && (
            <label
              htmlFor={inputId}
              className="text-sm font-medium cursor-pointer"
            >
              {label}
            </label>
          )}
        </div>

        {error && (
          <p className="text-xs text-rose-500">{error}</p>
        )}
      </div>
    );
  }

  const {
    control,
    formState: { errors },
  } = form;

  const errorMessage =
    error || (get(errors, name)?.message as string | undefined);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            <CheckboxPrimitive.Root
              ref={ref}
              id={inputId}
              checked={field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
              disabled={props.disabled}
              className={cn(
                "peer h-4 w-4 shrink-0 rounded border border-slate-300 ring-offset-background",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                "disabled:cursor-not-allowed disabled:opacity-50",
                "data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 data-[state=checked]:text-white",
                "dark:border-slate-600",
                errorMessage && "border-rose-500",
                className
              )}
            >
              <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
                <Check className="h-3 w-3" />
              </CheckboxPrimitive.Indicator>
            </CheckboxPrimitive.Root>

            {label && (
              <label
                htmlFor={inputId}
                className="text-sm font-medium cursor-pointer"
              >
                {label}
              </label>
            )}
          </div>

          {errorMessage && (
            <p className="text-xs text-rose-500">
              {errorMessage}
            </p>
          )}
        </div>
      )}
    />
  );
});

CustomCheckbox.displayName = "CustomCheckbox";

export { CustomCheckbox };
