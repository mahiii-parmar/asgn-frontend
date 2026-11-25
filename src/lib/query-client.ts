import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./api-client";

/**
 * The app's single react-query cache. Exported (not created inside
 * Providers) so the auth store can clear it on logout / org switch —
 * every cached query is org-scoped, so nothing may survive a session change.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
      // Don't retry what won't change on retry (validation, auth, not-found).
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status >= 400 && error.status < 500) &&
        failureCount < 2,
    },
  },
});
