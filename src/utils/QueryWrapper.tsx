'use client';
import { QueryClientProvider } from "@tanstack/react-query";
import { getQueryClient } from "./getQueryClient";
import React from "react";

interface Props {
    children: React.ReactNode;
};

const queryClient = getQueryClient();

export default function QueryWrapper({ children }: Props) {
    return (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
};