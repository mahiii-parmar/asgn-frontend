"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { orgsApi } from "@/lib/orgs-api";
import { tasksApi } from "@/lib/tasks-api";
import { queryKeys } from "@/lib/query-keys";
import { reportsApi } from "@/lib/reports-api";
import { readAccessToken } from "@/lib/session";
import { useAuthStore } from "@/stores";
import type { MemberRole, ReportFilters } from "@/types/api";

/** The signed-in user's role in the current org (from the access token; UI gating only). */
export function useSessionRole(): MemberRole | null {
  const token = useAuthStore((s) => s.accessToken);
  return readAccessToken(token)?.role ?? null;
}

/** Active members, first 100 (the API's max page) — with the total for the header. */
export function useTeamMembers() {
  return useQuery({
    queryKey: queryKeys.orgMembers,
    queryFn: () => orgsApi.members({ limit: 100 }),
  });
}

/** One member by user id (profile page). Resolves to null when they aren't an active member. */
export function useMember(userId: string) {
  return useQuery({
    queryKey: queryKeys.member(userId),
    queryFn: () => orgsApi.members({ userId, limit: 1 }),
    select: (page) => page.data[0] ?? null,
  });
}

export function useScorecards(filters: ReportFilters) {
  return useQuery({
    queryKey: queryKeys.scorecards(filters),
    queryFn: () => reportsApi.scorecards(filters),
  });
}

export function usePerformanceTrend(userId: string | undefined, days = 30) {
  return useQuery({
    queryKey: queryKeys.performanceTrend(userId, days),
    queryFn: () => reportsApi.performanceTrend({ userId, days }),
  });
}

/** Most recent tasks assigned to a member. */
export function useTasksByAssignee(userId: string, limit = 20) {
  const q = { assigneeId: userId, limit };
  return useQuery({ queryKey: queryKeys.tasks.list(q), queryFn: () => tasksApi.list(q) });
}

export function useInviteMembers() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: orgsApi.invite,
    onSuccess: (result) => {
      if (result.invited.length) {
        toast.success(
          `Invitation${result.invited.length > 1 ? "s" : ""} sent to ${result.invited.join(", ")}`,
        );
      }
      for (const s of result.skipped) toast.warning(`${s.email}: ${s.reason}`);
      qc.invalidateQueries({ queryKey: queryKeys.orgMembers });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Couldn't send invitations"),
  });
}
