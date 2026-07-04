"use client";

import { combineComponents } from "@/utils/combineComponents";
import { AuthProvider } from "./AuthContext";

export const RootContextProvider = combineComponents(AuthProvider);

