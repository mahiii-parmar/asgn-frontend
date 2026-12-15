import { apiClient } from "@/lib/api-client";
import type { MemberRole } from "@/types/api";

export interface PlatformUser {
  id: string;
  email: string;
  fullName: string;
}

export interface PlatformOrganization {
  id: string;
  name: string;
  slug: string;
}

export const platformApi = {
  users: (q: string) => apiClient.get<PlatformUser[]>(`/platform/users?q=${encodeURIComponent(q)}`),
  organizations: () => apiClient.get<PlatformOrganization[]>("/platform/organizations"),
  assignMember: (data: { email: string; orgId: string; role: MemberRole }) =>
    apiClient.post<{ email: string; orgName: string; role: MemberRole }>("/platform/memberships", data),
};
