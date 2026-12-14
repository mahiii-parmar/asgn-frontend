import type { MemberRole } from "@/types/api";

/** The claims the backend puts in an access token (see backend JwtPayload). */
export interface AccessTokenClaims {
  sub: string;
  email: string;
  orgId: string;
  role: MemberRole;
  exp?: number;
}

/**
 * Reads (does NOT verify) the access token's claims, for UI decisions only —
 * e.g. hiding an admin-only button. The backend verifies the signature and
 * enforces roles on every request.
 */
export function readAccessToken(token: string | null): AccessTokenClaims | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json) as AccessTokenClaims;
  } catch {
    return null;
  }
}
