import type { Notification } from "@/types";
import { apiClient, toQuery } from "./api-client";

export const notificationsApi = {
  list: (params: { type?: Notification["type"]; unreadOnly?: boolean; page?: number; limit?: number }) =>
    apiClient.getPage<Notification>(`/notifications${toQuery(params)}`),
  unreadCount: () => apiClient.get<{ count: number }>("/notifications/unread-count"),
  markAsRead: (id: string) => apiClient.patch<void>(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.post<void>("/notifications/read-all"),
  dismiss: (id: string) => apiClient.delete<void>(`/notifications/${id}`),
};
