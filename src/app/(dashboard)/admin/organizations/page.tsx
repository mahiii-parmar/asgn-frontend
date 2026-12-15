"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api-client";
import { platformApi, type PlatformOrganization, type PlatformUser } from "@/lib/platform-api";
import type { MemberRole } from "@/types/api";
import { useAuthStore } from "@/stores";
import { readAccessToken } from "@/lib/session";

const roles: MemberRole[] = ["org_admin", "project_manager", "team_lead", "employee", "client", "freelancer"];

export default function AdminOrganizationsPage() {
  const token = useAuthStore((s) => s.accessToken);
  const isSuperAdmin = readAccessToken(token)?.role === "super_admin";
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [organizations, setOrganizations] = useState<PlatformOrganization[]>([]);
  const [email, setEmail] = useState("");
  const [orgId, setOrgId] = useState("");
  const [role, setRole] = useState<MemberRole>("employee");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSuperAdmin) return;
    platformApi.organizations().then(setOrganizations).catch(() => toast.error("Could not load organizations"));
  }, [isSuperAdmin]);

  useEffect(() => {
    if (!isSuperAdmin || query.trim().length < 2) { setUsers([]); return; }
    const timer = setTimeout(() => {
      platformApi.users(query).then(setUsers).catch(() => toast.error("Could not search users"));
    }, 250);
    return () => clearTimeout(timer);
  }, [isSuperAdmin, query]);

  const selectedOrg = useMemo(() => organizations.find((org) => org.id === orgId), [organizations, orgId]);

  const assign = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const result = await platformApi.assignMember({ email, orgId, role });
      toast.success(`${result.email} assigned to ${result.orgName}`);
      setEmail(""); setQuery(""); setUsers([]);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not assign organization");
    } finally { setLoading(false); }
  };

  if (!isSuperAdmin) return <div className="p-8"><h1 className="text-xl font-semibold">Access denied</h1><p className="mt-2 text-muted-foreground">This page is available to superadmins.</p></div>;

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div><h1 className="text-2xl font-bold">Assign organization</h1><p className="mt-1 text-sm text-muted-foreground">Add a user to an organization so they can select it when they sign in.</p></div>
      <form onSubmit={assign} className="space-y-5 rounded-xl border bg-white p-5 dark:bg-slate-900">
        <div className="space-y-2">
          <label htmlFor="user-search" className="text-sm font-medium">Find a user</label>
          <input id="user-search" value={query} onChange={(event) => { setEmail(""); setQuery(event.target.value); }} placeholder="Search by name or email" className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm" />
          {users.length > 0 && <div className="max-h-48 overflow-auto rounded-lg border">{users.map((user) => <button type="button" key={user.id} onClick={() => { setEmail(user.email); setQuery(`${user.fullName} (${user.email})`); setUsers([]); }} className="block w-full border-b px-3 py-2 text-left text-sm last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800"><span className="font-medium">{user.fullName}</span><span className="ml-2 text-muted-foreground">{user.email}</span></button>)}</div>}
          {email && <p className="text-xs text-muted-foreground">Selected account: {email}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><label htmlFor="organization" className="text-sm font-medium">Organization</label><select id="organization" required value={orgId} onChange={(event) => setOrgId(event.target.value)} className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm"><option value="">Choose an organization</option>{organizations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}</select>{selectedOrg && <p className="text-xs text-muted-foreground">{selectedOrg.slug}</p>}</div>
          <div className="space-y-2"><label htmlFor="role" className="text-sm font-medium">Organization role</label><select id="role" value={role} onChange={(event) => setRole(event.target.value as MemberRole)} className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm">{roles.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></div>
        </div>
        <button disabled={!email || !orgId || loading} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{loading ? "Assigning…" : "Assign organization"}</button>
      </form>
    </div>
  );
}
