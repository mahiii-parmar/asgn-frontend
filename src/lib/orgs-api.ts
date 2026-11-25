import type { CurrentOrganization, InviteResult, MemberRole, OrgMember } from "@/types/api";
import { apiClient, toQuery } from "./api-client";

export const orgsApi = {
  current: () => apiClient.get<CurrentOrganization>("/orgs/current"),
  members: (params: { page?: number; limit?: number; userId?: string } = {}) =>
    apiClient.getPage<OrgMember>(`/orgs/members${toQuery(params)}`),
  /** org_admin only. */
  invite: (body: { emails: string[]; role: MemberRole; teamId?: string }) =>
    apiClient.post<InviteResult>("/orgs/invite", body),
};
