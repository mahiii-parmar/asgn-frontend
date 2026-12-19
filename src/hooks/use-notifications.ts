"use client";

import { useEffect } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  isFirebaseConfigured,
  requestFcmToken,
  subscribeForegroundMessages,
} from "@/lib/firebase";
import { notificationsApi } from "@/lib/notifications-api";
import { queryKeys } from "@/lib/query-keys";
import { getNotificationSocket } from "@/lib/socket";
import { useAuthStore } from "@/stores";
import type { Notification } from "@/types";
import type { Paginated } from "@/types/api";

const PAGE_SIZE = 30;
type NotificationPages = InfiniteData<Paginated<Notification>, number>;

/** One inbox tab (`type` undefined = All), newest first, loaded a page at a time. */
export function useNotifications(type?: Notification["type"]) {
  return useInfiniteQuery({
    queryKey: queryKeys.notifications.list(type),
    queryFn: ({ pageParam }) => notificationsApi.list({ type, page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: notificationsApi.unreadCount,
    select: (d) => d.count,
  });
}

/** Was this notification unread in any cached tab? (Each one appears in "All" plus its own tab.) */
function wasUnread(pages: NotificationPages[], id: string): boolean {
  return pages.some((d) => d.pages.some((p) => p.data.some((n) => n.id === id && !n.read)));
}

/**
 * A notification mutation that patches every cached inbox tab and the badge
 * immediately, rolls back if the request fails, then refetches.
 */
function useOptimisticNotificationMutation<V>(
  mutationFn: (v: V) => Promise<void>,
  patch: (n: Notification, v: V) => Notification | null,
  /** Change to the unread badge; `null` means "set it to 0". */
  unreadDelta: (pages: NotificationPages[], v: V) => number | null,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: async (v: V) => {
      await qc.cancelQueries({ queryKey: queryKeys.notifications.all });
      const lists = qc.getQueriesData<NotificationPages>({ queryKey: ["notifications", "list"] });
      const count = qc.getQueryData<{ count: number }>(queryKeys.notifications.unreadCount);
      const delta = unreadDelta(
        lists.map(([, d]) => d).filter((d): d is NotificationPages => !!d),
        v,
      );

      for (const [key, data] of lists) {
        if (!data) continue;
        qc.setQueryData<NotificationPages>(key, {
          ...data,
          pages: data.pages.map((p) => ({
            ...p,
            data: p.data.map((n) => patch(n, v)).filter((n): n is Notification => n !== null),
          })),
        });
      }
      if (count) {
        qc.setQueryData(queryKeys.notifications.unreadCount, {
          count: delta === null ? 0 : Math.max(0, count.count + delta),
        });
      }
      return { lists, count };
    },
    onError: (_err, _v, ctx) => {
      for (const [key, data] of ctx?.lists ?? []) qc.setQueryData(key, data);
      if (ctx?.count) qc.setQueryData(queryKeys.notifications.unreadCount, ctx.count);
      toast.error("Couldn't update notifications. Please try again.");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  });
}

/** Read / read-all / dismiss, all optimistic. */
export function useNotificationActions() {
  const markAsRead = useOptimisticNotificationMutation<string>(
    notificationsApi.markAsRead,
    (n, id) => (n.id === id ? { ...n, read: true } : n),
    (pages, id) => (wasUnread(pages, id) ? -1 : 0),
  );
  const markAllAsRead = useOptimisticNotificationMutation<void>(
    () => notificationsApi.markAllAsRead(),
    (n) => ({ ...n, read: true }),
    () => null,
  );
  const dismiss = useOptimisticNotificationMutation<string>(
    notificationsApi.dismiss,
    (n, id) => (n.id === id ? null : n),
    (pages, id) => (wasUnread(pages, id) ? -1 : 0),
  );
  return { markAsRead, markAllAsRead, dismiss };
}

/**
 * Live delivery: listens on the backend's Socket.IO `/notifications`
 * namespace and refreshes the inbox + badge when `notification.new` arrives.
 * Mount once, inside the authenticated layout.
 */
export function useNotificationSocket(): void {
  const qc = useQueryClient();
  const token = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);

  useEffect(() => {
    if (!token) return;
    const socket = getNotificationSocket(token);
    const onNew = (n: Notification) => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
      toast(notificationText(n));
    };
    socket.on("notification.new", onNew);

    // Automatically request notification permission (if not denied), generate
    // the FCM token, and register it with the backend session.
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission !== "denied" &&
      isFirebaseConfigured()
    ) {
      requestFcmToken()
        .then(async ({ token: fcmToken }) => {
          if (!fcmToken) return;
          // The backend stores the FCM token on the session (refresh-token) row,
          // so re-register whenever either side changes — keying on the FCM
          // token alone skipped re-registration after a refresh/org switch.
          const registrationKey = `${fcmToken}|${refreshToken ?? ""}`;
          if (sessionStorage.getItem("asgn_fcm_token") === registrationKey) return;
          await notificationsApi.registerDeviceToken({
            firebaseToken: fcmToken,
            ...(refreshToken ? { refreshToken } : {}),
          });
          sessionStorage.setItem("asgn_fcm_token", registrationKey);
        })
        .catch(() => {
          // Best-effort push setup; user can also trigger manually in Settings.
        });
    }

    let unsubscribeFcm: (() => void) | undefined;
    let active = true;
    subscribeForegroundMessages((payload) => {
      if (!active) return;
      qc.invalidateQueries({ queryKey: queryKeys.notifications.all });
      const title = payload.notification?.title;
      const body = payload.notification?.body;
      if (title) {
        toast(body ? `${title}: ${body}` : title);
      }
    }).then((unsub) => {
      if (active) unsubscribeFcm = unsub;
      else unsub();
    });

    return () => {
      active = false;
      socket.off("notification.new", onNew);
      unsubscribeFcm?.();
    };
  }, [token, refreshToken, qc]);
}

/** The inbox sentence as plain text: `{actor} {message} {taskTitle}` (reminders have no actor). */
export function notificationText(n: Notification): string {
  return [n.actor?.name, n.message, n.taskTitle].filter(Boolean).join(" ");
}
