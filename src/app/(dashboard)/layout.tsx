"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { TaskDetailDrawer } from "@/components/tasks/task-detail-drawer";
import { useNotificationSocket } from "@/hooks/use-notifications";
import { useAuthStore } from "@/stores";

/** Live notification delivery — only mounted once the user is authenticated. */
function NotificationSocket() {
  useNotificationSocket();
  return null;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (hasHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [hasHydrated, isAuthenticated, router]);

  if (!hasHydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <AppShell>
      <NotificationSocket />
      {children}
      <CreateTaskModal />
      <TaskDetailDrawer />
    </AppShell>
  );
}
