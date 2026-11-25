"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import {
  settingsApi,
  type ChannelPrefs,
  type NotificationEvent,
  type NotificationPreferences,
} from "@/lib/settings-api";
import { useAuthStore } from "@/stores";
import type { MemberRole } from "@/types/api";

const errorMessage = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

export function useMyOrganizations() {
  return useQuery({ queryKey: queryKeys.myOrganizations, queryFn: settingsApi.myOrganizations });
}

/**
 * Re-scopes the session to another org: new tokens (which clears every
 * cached query and the socket), fresh profile, back to the dashboard.
 */
export function useSwitchOrg() {
  const router = useRouter();
  return useMutation({
    mutationFn: async (orgId: string) => {
      const { refreshToken, setSession, refreshProfile } = useAuthStore.getState();
      const tokens = await settingsApi.switchOrg({ orgId, refreshToken: refreshToken ?? undefined });
      setSession(tokens);
      await refreshProfile();
    },
    onSuccess: () => router.replace("/dashboard"),
    onError: (err) => toast.error(errorMessage(err, "Couldn't switch organization")),
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: async (patch: { fullName?: string; phone?: string }) => {
      await settingsApi.updateMe(patch);
      await useAuthStore.getState().refreshProfile();
    },
    onSuccess: () => toast.success("Profile saved"),
    onError: (err) => toast.error(errorMessage(err, "Couldn't save your profile")),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (v: { currentPassword: string; newPassword: string }) =>
      settingsApi.changePassword({
        ...v,
        // keeps this session signed in; every other session is revoked
        refreshToken: useAuthStore.getState().refreshToken ?? undefined,
      }),
    onSuccess: () => toast.success("Password updated. You've been signed out everywhere else."),
    onError: (err) => toast.error(errorMessage(err, "Couldn't change the password")),
  });
}

export function useUpdateOrg() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: settingsApi.updateOrg,
    onSuccess: () => {
      toast.success("Organization saved");
      qc.invalidateQueries({ queryKey: queryKeys.currentOrg });
      qc.invalidateQueries({ queryKey: queryKeys.myOrganizations });
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't save the organization")),
  });
}

export function useUpdateMemberRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { membershipId: string; role: MemberRole }) =>
      settingsApi.updateMember(v.membershipId, { role: v.role }),
    onSuccess: () => toast.success("Role updated"),
    onError: (err) => toast.error(errorMessage(err, "Couldn't change the role")),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.orgMembers }),
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (membershipId: string) => settingsApi.removeMember(membershipId),
    onSuccess: () => toast.success("Member removed"),
    onError: (err) => toast.error(errorMessage(err, "Couldn't remove the member")),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.orgMembers }),
  });
}

export function useNotificationPreferences() {
  return useQuery({ queryKey: queryKeys.notificationPreferences, queryFn: settingsApi.preferences });
}

/** One checkbox toggle — optimistic, rolled back on failure. */
export function useTogglePreference() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { event: NotificationEvent; prefs: ChannelPrefs }) =>
      settingsApi.updatePreferences({ [v.event]: v.prefs }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: queryKeys.notificationPreferences });
      const previous = qc.getQueryData<NotificationPreferences>(queryKeys.notificationPreferences);
      if (previous) {
        qc.setQueryData<NotificationPreferences>(queryKeys.notificationPreferences, {
          ...previous,
          [v.event]: v.prefs,
        });
      }
      return { previous };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.notificationPreferences, ctx.previous);
      toast.error(errorMessage(err, "Couldn't save the preference"));
    },
    onSuccess: (prefs) => qc.setQueryData(queryKeys.notificationPreferences, prefs),
  });
}

export function useBilling() {
  const plans = useQuery({ queryKey: queryKeys.billing.plans, queryFn: settingsApi.plans, staleTime: 60 * 60 * 1000 });
  const subscription = useQuery({ queryKey: queryKeys.billing.subscription, queryFn: settingsApi.subscription });
  const invoices = useQuery({
    queryKey: queryKeys.billing.invoices,
    queryFn: () => settingsApi.invoices({ limit: 12 }),
  });
  return { plans, subscription, invoices };
}

export function useSubscribe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: settingsApi.subscribe,
    onSuccess: (s) => {
      toast.success(`Subscribed to ${s.plan.name}`);
      qc.invalidateQueries({ queryKey: ["billing"] });
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't start the subscription")),
  });
}
