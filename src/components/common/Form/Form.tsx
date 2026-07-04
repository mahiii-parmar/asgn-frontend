/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";

import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, ReactNode, FormHTMLAttributes } from "react";
import {
  FormProvider,
  useForm,
  UseFormReturn,
  DefaultValues,
  FieldValues,
} from "react-hook-form";
import * as Yup from "yup";

interface FormProps<T extends FieldValues = FieldValues> extends Omit<
  FormHTMLAttributes<HTMLFormElement>,
  "onSubmit"
> {
  schema: Yup.ObjectSchema<T | any>;
  children: ReactNode;
  onSubmit: (values: T, methods: UseFormReturn<T>) => void;
  defaultValues?: Partial<T>;
  resetData?: Partial<T>;
  className?: string;
}

export const Form = <T extends FieldValues = FieldValues>({
  schema,
  children,
  onSubmit,
  defaultValues,
  resetData,
  ...rest
}: FormProps<T>) => {
  const methods = useForm({
    defaultValues: defaultValues as DefaultValues<T> | undefined,
    values: resetData as T | undefined, 
    resolver: yupResolver(schema),
  });

  // useEffect(() => {
  //   if (resetData) {
  //     methods.reset(resetData as T);
  //   }
  // }, [methods, resetData]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    const target = event.target as HTMLInputElement;
    const isTagInput = target.name === "tags";

    if (event.key === "Enter" && !isTagInput) {
      event.preventDefault();
      methods.handleSubmit((values) => {
        onSubmit(values, methods);
      })();
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        method="post"
        onSubmit={methods.handleSubmit((values) => {
          onSubmit(values, methods);
        })}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {children}
      </form>
    </FormProvider>
  );
};
