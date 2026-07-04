"use client";

import React, { ReactNode, ComponentType } from "react";

export function combineComponents(
  ...providers: ComponentType<{ children: ReactNode }>[]
) {
  return ({ children }: { children: ReactNode }) => {
    return providers.reduceRight((acc, Provider) => {
      return <Provider>{acc}</Provider>;
    }, children);
  };
}

