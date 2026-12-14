"use client";

import { useState } from "react";
import { Bell, Copy, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ErrorState, LoadingSkeleton } from "@/components/shared/empty-state";
import { useNotificationPreferences, useTogglePreference } from "@/hooks/use-settings";
import { isFirebaseConfigured, requestFcmToken } from "@/lib/firebase";
import { notificationsApi } from "@/lib/notifications-api";
import type { ChannelPrefs, NotificationEvent } from "@/lib/settings-api";
import { useAuthStore } from "@/stores";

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
  const refreshToken = useAuthStore((s) => s.refreshToken);

  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [testing, setTesting] = useState(false);

  const firebaseConfigured = isFirebaseConfigured();

  const handleEnablePush = async () => {
    setGenerating(true);
    try {
      const { token, error } = await requestFcmToken();
      if (!token) {
        toast.error(error ?? "Could not generate FCM token.");
        return;
      }
      setFcmToken(token);
      await notificationsApi.registerDeviceToken({
        firebaseToken: token,
        ...(refreshToken ? { refreshToken } : {}),
      });
      toast.success("FCM push token generated and registered with your session.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to register FCM token.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSendTestPush = async () => {
    setTesting(true);
    try {
      const res = await notificationsApi.sendTestPush(fcmToken ? { token: fcmToken } : undefined);
      if (res.sent > 0) {
        toast.success(`Test push sent (mode: ${res.mode}, delivered: ${res.sent}).`);
      } else {
        toast.warning(
          `No push delivered (mode: ${res.mode}, sent: ${res.sent}, failed: ${res.failed}).`,
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send test push.");
    } finally {
      setTesting(false);
    }
  };

  const handleCopyToken = async () => {
    if (!fcmToken) return;
    await navigator.clipboard.writeText(fcmToken);
    toast.success("FCM token copied to clipboard.");
  };

  if (prefs.isError) return <ErrorState error={prefs.error} onRetry={() => prefs.refetch()} />;
  if (!prefs.data) return <LoadingSkeleton className="h-64 w-full" />;
  const data = prefs.data;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-medium">
              <Bell className="h-4 w-4 text-indigo-600" />
              <span>Browser Push Notifications (Firebase FCM)</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {firebaseConfigured
                ? "Generate a device FCM token and register it with your active session to receive push notifications."
                : "Set NEXT_PUBLIC_FIREBASE_* and NEXT_PUBLIC_FIREBASE_VAPID_KEY in frontend/.env.local to enable browser FCM token generation."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={handleEnablePush}
              disabled={generating || !firebaseConfigured}
            >
              {generating ? "Generating..." : fcmToken ? "Refresh FCM Token" : "Enable & Generate FCM Token"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleSendTestPush}
              disabled={testing}
            >
              <Send className="mr-1.5 h-3.5 w-3.5" />
              {testing ? "Sending..." : "Send Test Push"}
            </Button>
          </div>
        </div>

        {fcmToken && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
            <code className="flex-1 truncate font-mono">{fcmToken}</code>
            <Button type="button" size="sm" variant="ghost" onClick={handleCopyToken}>
              <Copy className="mr-1 h-3.5 w-3.5" />
              Copy
            </Button>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b dark:border-slate-700">
              <th className="text-left py-2">Event</th>
              {CHANNELS.map((c) => (
                <th key={c.key} className="text-center py-2">
                  {c.label}
                </th>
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
                        toggle.mutate({
                          event,
                          prefs: { ...data[event], [c.key]: checked === true },
                        })
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-muted-foreground">
          In-app notifications are delivered live via WebSocket, and push notifications are delivered via Firebase Cloud Messaging when enabled above.
        </p>
      </div>
    </div>
  );
}
