"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { useEffect, useState } from "react";
import { useNotificationStore } from "@/stores";
import { notifications as mockNotifications } from "@/lib/mock-data";
import { RootContextProvider } from "@/context/rootContextProvider";
import { ReduxProvider } from "@/redux/ReduxProvider";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function NotificationInitializer({ children }: { children: React.ReactNode }) {
  const store = useNotificationStore();

  useEffect(() => {
    if (store.notifications.length === 0) {
      useNotificationStore.setState({ notifications: mockNotifications });
    }
  }, [store.notifications.length]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-background" />;
  }

  return (
    <RootContextProvider>
      <QueryClientProvider client={queryClient}>
        <ReduxProvider>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <NotificationInitializer>
            {children}
            <Toaster position="top-right" richColors closeButton />
          </NotificationInitializer>
        </ThemeProvider>
        </ReduxProvider>
      </QueryClientProvider>
    </RootContextProvider>
  );
}
