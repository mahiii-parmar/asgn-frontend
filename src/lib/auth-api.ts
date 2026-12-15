import { apiClient } from "@/lib/api-client";

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
}

export interface MembershipOption {
  orgId: string;
  orgName: string;
  role: string;
}

export interface OrgSelectionRequired {
  requiresOrgSelection: true;
  orgSelectToken: string;
  memberships: MembershipOption[];
}

export type LoginResult = TokenPair | OrgSelectionRequired;

export function isOrgSelectionRequired(result: LoginResult): result is OrgSelectionRequired {
  return "requiresOrgSelection" in result && result.requiresOrgSelection === true;
}

/** `GET /users/me` — user fields use the same names as the app's `User` type (`name`/`avatar`). */
export interface ApiUser {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  avatar?: string | null;
  emailVerifiedAt?: string | null;
}

export interface Organization {
  id: string;
  name: string;
  timezone: string;
}

export const authApi = {
  register: (data: { email: string; password: string; fullName: string; phone?: string }) =>
    apiClient.post<{ userId: string; otpSent: true }>("/auth/register", data, { skipAuth: true }),

  verifyOtp: (data: { email: string; otp: string }) =>
    apiClient.post<{ verified: true }>("/auth/verify-otp", data, { skipAuth: true }),

  completeRegistration: (data: { email: string; password: string; organizationName?: string; timezone?: string; invitationToken?: string }) =>
    apiClient.post<TokenPair>("/auth/complete-registration", data, { skipAuth: true }),

  acceptInvitation: (token: string) =>
    apiClient.post<{ orgId: string; role: string }>(`/orgs/invitations/${encodeURIComponent(token)}/accept`),

  resendOtp: (data: { email: string; purpose?: "email_verification" | "password_reset" }) =>
    apiClient.post<{ sent: true }>("/auth/resend-otp", data, { skipAuth: true }),

  login: (data: { email: string; password: string; firebaseToken?: string }) =>
    apiClient.post<LoginResult>("/auth/login", data, { skipAuth: true }),

  selectOrg: (data: { orgSelectToken: string; orgId: string; firebaseToken?: string }) =>
    apiClient.post<TokenPair>("/auth/select-org", data, { skipAuth: true }),

  switchOrg: (data: { orgId: string; refreshToken?: string }) =>
    apiClient.post<TokenPair>("/auth/switch-org", data),

  forgotPassword: (data: { email: string }) =>
    apiClient.post<{ sent: true }>("/auth/forgot-password", data, { skipAuth: true }),

  resetPassword: (data: { email: string; token: string; newPassword: string }) =>
    apiClient.post<{ reset: true }>("/auth/reset-password", data, { skipAuth: true }),

  refreshToken: (data: { refreshToken: string }) =>
    apiClient.post<TokenPair>("/auth/refresh-token", data, { skipAuth: true }),

  logout: (data: { refreshToken: string }) => apiClient.post<void>("/auth/logout", data),

  getMe: () => apiClient.get<ApiUser>("/users/me"),

  createOrg: (data: { name: string; timezone?: string }) =>
    apiClient.post<Organization>("/orgs", data),

  inviteMembers: (data: { emails: string[]; role: string }) =>
    apiClient.post<unknown>("/orgs/invite", data),
};
