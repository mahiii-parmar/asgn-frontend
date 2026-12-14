"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/shared/avatar";
import { useChangePassword, useUpdateProfile } from "@/hooks/use-settings";
import { useAuthStore } from "@/stores";

const card = "rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800";

export function ProfileTab() {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useUpdateProfile();
  const [name, setName] = useState(user?.name ?? "");
  const nameChanged = name.trim() !== (user?.name ?? "") && name.trim().length >= 2;

  return (
    <div className="space-y-6">
      <form
        className={card}
        onSubmit={(e) => {
          e.preventDefault();
          if (nameChanged) updateProfile.mutate({ fullName: name.trim() });
        }}
      >
        <div className="flex items-center gap-4 mb-6">
          <Avatar name={user?.name ?? ""} src={user?.avatar ?? undefined} size="xl" />
          <div>
            <Button type="button" variant="outline" size="sm" disabled>
              Upload Photo
            </Button>
            <p className="mt-1 text-xs text-muted-foreground">Photo upload isn&apos;t available yet.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={name.trim().length < 2 ? "At least 2 characters" : undefined}
          />
          <div>
            <Input label="Email" type="email" value={user?.email ?? ""} disabled readOnly />
            <p className="mt-1 text-xs text-muted-foreground">Your sign-in email can&apos;t be changed here.</p>
          </div>
          <div>
            <label htmlFor="profile-language" className="text-sm font-medium">Language</label>
            <select
              id="profile-language"
              disabled
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm opacity-60 dark:border-slate-700 dark:bg-slate-900"
            >
              <option>English</option>
            </select>
            <p className="mt-1 text-xs text-muted-foreground">More languages are coming.</p>
          </div>
        </div>
        <Button type="submit" className="mt-6" loading={updateProfile.isPending} disabled={!nameChanged}>
          Save Changes
        </Button>
      </form>

      <ChangePasswordCard />
    </div>
  );
}

function ChangePasswordCard() {
  const change = useChangePassword();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  const tooShort = next.length > 0 && next.length < 8;
  const mismatch = confirm.length > 0 && confirm !== next;
  const canSubmit = current.length > 0 && next.length >= 8 && next === confirm;

  return (
    <form
      className={card}
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSubmit) return;
        change.mutate(
          { currentPassword: current, newPassword: next },
          {
            onSuccess: () => {
              setCurrent("");
              setNext("");
              setConfirm("");
            },
          },
        );
      }}
    >
      <h3 className="font-semibold mb-1">Change Password</h3>
      <p className="text-sm text-muted-foreground mb-4">
        You&apos;ll stay signed in here; other devices will be signed out.
      </p>
      <div className="space-y-4 max-w-md">
        <Input label="Current Password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        <Input
          label="New Password"
          type="password"
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          error={tooShort ? "At least 8 characters" : undefined}
        />
        <Input
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? "Passwords don't match" : undefined}
        />
        <Button type="submit" loading={change.isPending} disabled={!canSubmit}>
          Update Password
        </Button>
      </div>
    </form>
  );
}
