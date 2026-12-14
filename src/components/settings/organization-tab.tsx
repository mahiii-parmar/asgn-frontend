"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorState, LoadingSkeleton } from "@/components/shared/empty-state";
import { useCurrentOrg } from "@/hooks/use-org";
import { useUpdateOrg } from "@/hooks/use-settings";
import { useSessionRole } from "@/hooks/use-team";
import type { CurrentOrganization } from "@/types/api";

/** IANA zones offered in the picker (the API accepts any valid IANA name). */
const TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC",
];

export function OrganizationTab() {
  const org = useCurrentOrg();
  if (org.isError) return <ErrorState error={org.error} onRetry={() => org.refetch()} />;
  if (!org.data) return <LoadingSkeleton className="h-48 w-full" />;
  // keyed so the form resets if the org is switched or saved elsewhere
  return <OrganizationForm key={`${org.data.id}:${org.data.name}:${org.data.timezone}`} org={org.data} />;
}

function OrganizationForm({ org }: { org: CurrentOrganization }) {
  const isAdmin = useSessionRole() === "org_admin";
  const update = useUpdateOrg();
  const [name, setName] = useState(org.name);
  const [timezone, setTimezone] = useState(org.timezone);
  const zones = TIMEZONES.includes(org.timezone) ? TIMEZONES : [org.timezone, ...TIMEZONES];
  const dirty = (name.trim() !== org.name && name.trim().length >= 2) || timezone !== org.timezone;

  return (
    <form
      className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!dirty) return;
        update.mutate({
          name: name.trim() !== org.name ? name.trim() : undefined,
          timezone: timezone !== org.timezone ? timezone : undefined,
        });
      }}
    >
      <Input
        label="Organization Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={!isAdmin}
        error={name.trim().length < 2 ? "At least 2 characters" : undefined}
      />
      <div>
        <label htmlFor="org-timezone" className="text-sm font-medium">Timezone</label>
        <select
          id="org-timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          disabled={!isAdmin}
          className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
        >
          {zones.map((z) => (
            <option key={z} value={z}>{z}</option>
          ))}
        </select>
      </div>
      {isAdmin ? (
        <Button type="submit" loading={update.isPending} disabled={!dirty}>Save</Button>
      ) : (
        <p className="text-xs text-muted-foreground">Only organization admins can change these settings.</p>
      )}
    </form>
  );
}
