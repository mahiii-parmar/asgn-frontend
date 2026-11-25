"use client";

import { useState } from "react";
import Link from "next/link";
import { UserPlus, Users } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { Avatar } from "@/components/shared/avatar";
import { StarRating } from "@/components/shared/star-rating";
import { Badge } from "@/components/shared/badge";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/shared/empty-state";
import { InviteMemberDialog } from "@/components/team/invite-member-dialog";
import { Button } from "@/components/ui/button";
import { useTeamWorkload } from "@/hooks/use-reports";
import { useScorecards, useSessionRole, useTeamMembers } from "@/hooks/use-team";
import { MEMBER_ROLE_LABELS } from "@/lib/constants";

/** Ratings on the cards cover the same window as the Reports page default. */
const SCORECARD_FILTERS = { period: "last_30_days" } as const;

export default function TeamPage() {
  const [inviteOpen, setInviteOpen] = useState(false);
  const members = useTeamMembers();
  const scorecards = useScorecards(SCORECARD_FILTERS);
  const workload = useTeamWorkload();
  const isAdmin = useSessionRole() === "org_admin";

  const scoreByUser = new Map((scorecards.data ?? []).map((s) => [s.userId, s]));
  const activeByUser = new Map((workload.data ?? []).map((w) => [w.userId, w.activeTasks]));
  const total = members.data?.total;

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Team" }]} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Team</h1>
          <p className="text-muted-foreground mt-1">
            {total === undefined ? " " : `${total} member${total === 1 ? "" : "s"}`}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Invite Member
          </Button>
        )}
      </div>

      {members.isError ? (
        <ErrorState error={members.error} onRetry={() => members.refetch()} />
      ) : !members.data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : members.data.data.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members yet"
          description="Invite your teammates to start assigning work."
          actionLabel={isAdmin ? "Invite Member" : undefined}
          onAction={isAdmin ? () => setInviteOpen(true) : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.data.data.map((m) => {
              const score = scoreByUser.get(m.user.id);
              const rating = score?.overallScore ?? 0;
              return (
                <div
                  key={m.id}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="flex items-start gap-4">
                    <Avatar name={m.user.name} src={m.user.avatar ?? undefined} size="lg" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{m.user.name}</h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {m.teamName ?? "No department"}
                      </p>
                      <Badge className="mt-2">{MEMBER_ROLE_LABELS[m.role] ?? m.role}</Badge>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                    <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-900">
                      <p className="text-lg font-bold">{workload.data ? (activeByUser.get(m.user.id) ?? 0) : "–"}</p>
                      <p className="text-xs text-muted-foreground">Active Tasks</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-900">
                      <StarRating value={Math.round(rating)} readonly size="sm" />
                      <p className="text-xs text-muted-foreground mt-1">
                        {score && score.tasksCompleted > 0 ? `${rating}/5` : "Not rated yet"}
                      </p>
                    </div>
                  </div>
                  <Link href={`/team/${m.user.id}`}>
                    <Button variant="outline" size="sm" className="w-full mt-4">
                      View Profile
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
          {total !== undefined && total > members.data.data.length && (
            <p className="text-center text-sm text-muted-foreground">
              Showing the first {members.data.data.length} of {total} members.
            </p>
          )}
        </>
      )}

      {isAdmin && <InviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} />}
    </div>
  );
}
