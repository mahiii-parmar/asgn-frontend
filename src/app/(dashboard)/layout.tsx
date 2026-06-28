"use client";

import { AppShell } from "@/components/layout/app-shell";
import { CreateTaskModal } from "@/components/tasks/create-task-modal";
import { TaskDetailDrawer } from "@/components/tasks/task-detail-drawer";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      {children}
      <CreateTaskModal />
      <TaskDetailDrawer />
    </AppShell>
  );
}
