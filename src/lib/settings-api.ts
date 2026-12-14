import type { ApiUser, TokenPair } from "./auth-api";
import type { CurrentOrganization, MemberRole, Paginated } from "@/types/api";
import { ApiError, apiClient, toQuery } from "./api-client";

export interface MyOrganization {
  orgId: string;
  name: string;
  logoUrl: string | null;
  role: MemberRole;
  /** The org the current session is scoped to. */
  current: boolean;
}

/** Keys match the backend NOTIFICATION_EVENTS. */
export type NotificationEvent =
  | "task_assigned"
  | "task_completed"
  | "task_status_changed"
  | "task_rated"
  | "mentioned"
  | "due_reminder"
  | "project_invited";

export interface ChannelPrefs {
  push: boolean;
  email: boolean;
  inApp: boolean;
}

export type NotificationPreferences = Record<NotificationEvent, ChannelPrefs>;

export interface Plan {
  id: string;
  code: string;
  name: string;
  priceInrMonthly: number;
  priceInrYearly: number;
  limits: Record<string, number>;
  features: Record<string, boolean>;
}

export interface Subscription {
  id: string;
  status: string;
  billingCycle: "monthly" | "yearly" | string;
  seats: number;
  plan: Plan;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  amountInr: number;
  gstInr: number;
  totalInr: number;
  status: string;
  issuedAt: string;
  paidAt?: string | null;
}

export const settingsApi = {
  // profile
  updateMe: (patch: { fullName?: string; phone?: string }) => apiClient.patch<ApiUser>("/users/me", patch),
  myOrganizations: () => apiClient.get<MyOrganization[]>("/users/me/organizations"),
  changePassword: (body: { currentPassword: string; newPassword: string; refreshToken?: string }) =>
    apiClient.post<{ changed: true }>("/auth/change-password", body),
  switchOrg: (body: { orgId: string; refreshToken?: string }) =>
    apiClient.post<TokenPair>("/auth/switch-org", body),

  // organization (org_admin)
  updateOrg: (patch: { name?: string; timezone?: string }) =>
    apiClient.patch<CurrentOrganization>("/orgs/current", patch),
  updateMember: (membershipId: string, patch: { role?: MemberRole; status?: string }) =>
    apiClient.patch<unknown>(`/orgs/members/${membershipId}`, patch),
  removeMember: (membershipId: string) => apiClient.delete<void>(`/orgs/members/${membershipId}`),

  // notification preferences
  preferences: () => apiClient.get<NotificationPreferences>("/notifications/preferences"),
  updatePreferences: (preferences: Partial<NotificationPreferences>) =>
    apiClient.patch<NotificationPreferences>("/notifications/preferences", { preferences }),

  // billing
  /** Public route: sent with the static client token, not the user token (StaticTokenGuard). */
  plans: () => apiClient.get<Plan[]>("/billing/plans", { skipAuth: true }),
  /** null when the org has no subscription yet (the API answers 404). */
  subscription: async (): Promise<Subscription | null> => {
    try {
      return await apiClient.get<Subscription>("/billing/subscription");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },
  invoices: (params: { page?: number; limit?: number } = {}): Promise<Paginated<Invoice>> =>
    apiClient.getPage<Invoice>(`/billing/invoices${toQuery(params)}`),
  subscribe: (body: { planCode: string; billingCycle?: "monthly" | "yearly" }) =>
    apiClient.post<Subscription>("/billing/subscription", body),
};
