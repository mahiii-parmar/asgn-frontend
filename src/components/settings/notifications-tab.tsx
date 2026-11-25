"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { ErrorState, LoadingSkeleton } from "@/components/shared/empty-state";
import { useNotificationPreferences, useTogglePreference } from "@/hooks/use-settings";
import type { ChannelPrefs, NotificationEvent } from "@/lib/settings-api";

const ROWS: { event: NotificationEvent; label: string }[] = [
  { event: "task_assigned", label: "Task assigned to me" },
  { event: "task_completed", label: "Task completed" },
  { event: "mentioned", label: "Comment mentions" },
  { event: "due_reminder", label: "Due date reminders" },
  { event: "task_status_changed", label: "Other status changes on my tasks" },
  { event: "task_rated", label: "My work was rated" },
  { event: "project_invited", label: "Added to a project" },
];

const CHANNELS: { key: keyof ChannelPrefs; label: string }[] = [
  { key: "push", label: "Push" },
  { key: "email", label: "Email" },
  { key: "inApp", label: "In-app" },
];

export function NotificationsTab() {
  const prefs = useNotificationPreferences();
  const toggle = useTogglePreference();

  if (prefs.isError) return <ErrorState error={prefs.error} onRetry={() => prefs.refetch()} />;
  if (!prefs.data) return <LoadingSkeleton className="h-64 w-full" />;
  const data = prefs.data;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b dark:border-slate-700">
            <th className="text-left py-2">Event</th>
            {CHANNELS.map((c) => (
              <th key={c.key} className="text-center py-2">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(({ event, label }) => (
            <tr key={event} className="border-b border-slate-50 dark:border-slate-800">
              <td className="py-3">{label}</td>
              {CHANNELS.map((c) => (
                <td key={c.key} className="text-center">
                  <Checkbox
                    aria-label={`${label} — ${c.label}`}
                    checked={data[event]?.[c.key] ?? true}
                    onCheckedChange={(checked) =>
                      toggle.mutate({ event, prefs: { ...data[event], [c.key]: checked === true } })
                    }
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs text-muted-foreground">
        Only in-app notifications are delivered today. Your email and push choices are saved and will apply
        when those channels launch.
      </p>
    </div>
  );
}
