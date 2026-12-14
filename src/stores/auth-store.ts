import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi, type ApiUser } from "@/lib/auth-api";
import { queryClient } from "@/lib/query-client";
import { disconnectNotificationSocket } from "@/lib/socket";

/** Every cached query and the live socket belong to the session being ended. */
function resetSessionCaches(): void {
  queryClient.clear();
  disconnectNotificationSocket();
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar?: string | null;
}

function toAuthUser(user: ApiUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatar: user.avatar,
  };
}

interface AuthStore {
  isAuthenticated: boolean;
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  /** True once the persisted store has been read back on the client. */
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setSession: (tokens: { accessToken: string; refreshToken: string }) => void;
  setUser: (user: AuthUser) => void;
  clearSession: () => void;
  /** Loads the current profile using the access token already in state. */
  refreshProfile: () => Promise<void>;
  /** Attempts to exchange the stored refresh token for a new access token. */
  tryRefresh: () => Promise<boolean>;
  /** Best-effort server-side revoke, then always clears local state. */
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      accessToken: null,
      refreshToken: null,
      hasHydrated: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      // A new session can be a different user or org (login, register's
      // switch-org), so it starts from an empty cache. Token refresh doesn't
      // go through here — see tryRefresh.
      setSession: ({ accessToken, refreshToken }) => {
        resetSessionCaches();
        set({ accessToken, refreshToken, isAuthenticated: true });
      },

      setUser: (user) => set({ user }),

      clearSession: () => {
        resetSessionCaches();
        set({ isAuthenticated: false, user: null, accessToken: null, refreshToken: null });
      },

      refreshProfile: async () => {
        const apiUser = await authApi.getMe();
        set({ user: toAuthUser(apiUser) });
      },

      tryRefresh: async () => {
        const refreshToken = get().refreshToken;
        if (!refreshToken) return false;
        try {
          const tokens = await authApi.refreshToken({ refreshToken });
          set({
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            isAuthenticated: true,
          });
          return true;
        } catch {
          return false;
        }
      },

      logout: async () => {
        const refreshToken = get().refreshToken;
        if (refreshToken) {
          try {
            await authApi.logout({ refreshToken });
          } catch {
            // best-effort — local state is cleared regardless
          }
        }
        resetSessionCaches();
        set({ isAuthenticated: false, user: null, accessToken: null, refreshToken: null });
      },
    }),
    {
      name: "asgn-auth",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    },
  ),
);
