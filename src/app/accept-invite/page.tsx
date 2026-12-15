"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api-client";
import { authApi } from "@/lib/auth-api";
import { useAuthStore } from "@/stores";

function AcceptInviteContent() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setSession = useAuthStore((state) => state.setSession);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const handled = useRef(false);
  const [message, setMessage] = useState("Checking your invitation…");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError("This invitation link is missing its token. Ask the organization admin to send a new invitation.");
      return;
    }
    if (!hasHydrated || !isAuthenticated || handled.current) return;
    handled.current = true;

    void (async () => {
      try {
        const membership = await authApi.acceptInvitation(token);
        const tokens = await authApi.switchOrg({ orgId: membership.orgId });
        setSession(tokens);
        await refreshProfile();
        router.replace("/dashboard");
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Could not accept this invitation.");
      }
    })();
  }, [hasHydrated, isAuthenticated, refreshProfile, router, setSession, token]);

  const returnTo = token ? `/accept-invite?token=${encodeURIComponent(token)}` : "/accept-invite";
  const loginHref = `/login?returnTo=${encodeURIComponent(returnTo)}`;
  const registerHref = token ? `/register?invitationToken=${encodeURIComponent(token)}` : "/register";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
      <section className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-8 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h1 className="text-2xl font-semibold">Accept organization invitation</h1>
        {error ? (
          <>
            <p className="text-sm text-rose-600">{error}</p>
            <p className="text-sm text-muted-foreground">The invitation may have expired or may belong to a different email address.</p>
          </>
        ) : isAuthenticated ? (
          <p className="text-sm text-muted-foreground">{message}</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">Sign in with the invited email, or create an account to join this organization.</p>
            <div className="flex flex-col gap-2">
              <Link href={loginHref} className={buttonVariants()}>
                Sign in to accept
              </Link>
              <Link href={registerHref} className={cn(buttonVariants({ variant: "outline" }))}>
                Create account and join
              </Link>
            </div>
          </>
        )}
        <Link href="/" className="inline-block text-sm text-indigo-600 hover:underline">Back to home</Link>
      </section>
    </main>
  );
}

export default function AcceptInvitePage() {
  return <Suspense fallback={<main className="flex min-h-screen items-center justify-center">Loading invitation…</main>}><AcceptInviteContent /></Suspense>;
}
