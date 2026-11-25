"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { LoadingSkeleton } from "@/components/shared/empty-state";
import { useCurrentOrg } from "@/hooks/use-org";
import { useMyOrganizations, useSwitchOrg } from "@/hooks/use-settings";
import { MEMBER_ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Sidebar org picker — lists the caller's active memberships and re-scopes the session on pick. */
export function OrgSwitcher() {
  const org = useCurrentOrg();
  const orgs = useMyOrganizations();
  const switchOrg = useSwitchOrg();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
          aria-label="Switch organization"
        >
          {org.data ? (
            <span className="truncate font-medium">{org.data.name}</span>
          ) : (
            <LoadingSkeleton className="h-4 w-32" />
          )}
          {switchOrg.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          )}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 w-56 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          <DropdownMenu.Label className="px-2 py-1.5 text-xs font-semibold uppercase text-muted-foreground">
            Organizations
          </DropdownMenu.Label>
          {!orgs.data ? (
            <div className="px-2 py-2">
              <LoadingSkeleton className="h-4 w-full" />
            </div>
          ) : (
            orgs.data.map((o) => (
              <DropdownMenu.Item
                key={o.orgId}
                disabled={o.current || switchOrg.isPending}
                onSelect={() => switchOrg.mutate(o.orgId)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm outline-none",
                  "data-highlighted:bg-slate-100 dark:data-highlighted:bg-slate-700",
                  o.current && "cursor-default"
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{o.name}</p>
                  <p className="text-xs text-muted-foreground">{MEMBER_ROLE_LABELS[o.role] ?? o.role}</p>
                </div>
                {o.current && <Check className="h-4 w-4 text-indigo-600" aria-label="Current organization" />}
              </DropdownMenu.Item>
            ))
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
