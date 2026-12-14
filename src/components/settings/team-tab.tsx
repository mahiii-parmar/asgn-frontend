"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState, ListSkeleton } from "@/components/shared/empty-state";
import { InviteMemberDialog } from "@/components/team/invite-member-dialog";
import { useRemoveMember, useUpdateMemberRole } from "@/hooks/use-settings";
import { useSessionRole, useTeamMembers } from "@/hooks/use-team";
import { INVITABLE_ROLES, MEMBER_ROLE_LABELS } from "@/lib/constants";
import { useAuthStore } from "@/stores";
import type { MemberRole, OrgMember } from "@/types/api";

export function TeamTab() {
  const members = useTeamMembers();
  const isAdmin = useSessionRole() === "org_admin";
  const me = useAuthStore((s) => s.user?.id);
  const updateRole = useUpdateMemberRole();
  const remove = useRemoveMember();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [removing, setRemoving] = useState<OrgMember | null>(null);

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-semibold">Team Members</h3>
          <p className="text-sm text-muted-foreground">
            {isAdmin ? "Change roles or remove people from the organization." : "Only admins can change roles."}
          </p>
        </div>
        {isAdmin && (
          <Button size="sm" onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" /> Invite Member
          </Button>
        )}
      </div>

      {members.isError ? (
        <ErrorState error={members.error} onRetry={() => members.refetch()} />
      ) : !members.data ? (
        <ListSkeleton count={4} />
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {members.data.data.map((m) => {
            const isMe = m.user.id === me;
            return (
              <div key={m.id} className="flex items-center gap-3 py-3">
                <Avatar name={m.user.name} src={m.user.avatar ?? undefined} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">
                    {m.user.name}
                    {isMe && <span className="ml-1 text-xs text-muted-foreground">(you)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{m.user.email}</p>
                </div>
                {isAdmin && !isMe ? (
                  <select
                    aria-label={`Role for ${m.user.name}`}
                    value={m.role}
                    onChange={(e) => updateRole.mutate({ membershipId: m.id, role: e.target.value as MemberRole })}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    {INVITABLE_ROLES.map((r) => (
                      <option key={r} value={r}>{MEMBER_ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                ) : (
                  <span className="text-sm text-muted-foreground">{MEMBER_ROLE_LABELS[m.role] ?? m.role}</span>
                )}
                {isAdmin && !isMe && (
                  <Button variant="ghost" size="sm" onClick={() => setRemoving(m)}>
                    Remove
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {isAdmin && <InviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} />}
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.user.name ?? "member"}?`}
        description="They'll lose access to this organization's projects and tasks. Their past work stays."
        confirmLabel="Remove"
        destructive
        onConfirm={() => removing && remove.mutate(removing.id)}
      />
    </div>
  );
}
