"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInviteMembers } from "@/hooks/use-team";
import { INVITABLE_ROLES, MEMBER_ROLE_LABELS } from "@/lib/constants";
import type { MemberRole } from "@/types/api";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Splits "a@x.com, b@y.com\nc@z.com" into trimmed, de-duplicated addresses. */
function parseEmails(raw: string): string[] {
  return [...new Set(raw.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];
}

export function InviteMemberDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [raw, setRaw] = useState("");
  const [role, setRole] = useState<MemberRole>("employee");
  const invite = useInviteMembers();

  const emails = parseEmails(raw);
  const invalid = emails.filter((e) => !EMAIL.test(e));

  const close = (next: boolean) => {
    if (!next) {
      setRaw("");
      setRole("employee");
    }
    onOpenChange(next);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emails.length || invalid.length) return;
    invite.mutate({ emails, role }, { onSuccess: () => close(false) });
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Invite members</DialogTitle>
          <DialogDescription>
            Each person gets an email with a link to join. Invitations expire after a few days.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="invite-emails" className="text-sm font-medium">
              Email addresses
            </label>
            <textarea
              id="invite-emails"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              rows={3}
              placeholder="ananya@company.com, rohan@company.com"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Separate with commas or new lines.
              {emails.length > 0 && ` ${emails.length} address${emails.length > 1 ? "es" : ""}.`}
            </p>
            {invalid.length > 0 && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                Not a valid email: {invalid.join(", ")}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="invite-role" className="text-sm font-medium">
              Role
            </label>
            <select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value as MemberRole)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {INVITABLE_ROLES.map((r) => (
                <option key={r} value={r}>
                  {MEMBER_ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={invite.isPending}
              disabled={!emails.length || invalid.length > 0}
            >
              Send invitation{emails.length > 1 ? "s" : ""}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
