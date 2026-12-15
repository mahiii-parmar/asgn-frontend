"use client";

import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuthStore } from "@/stores";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  authApi,
  isOrgSelectionRequired,
  type MembershipOption,
} from "@/lib/auth-api";
import { ApiError } from "@/lib/api-client";
import { getExistingFcmToken } from "@/lib/firebase";

const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);
  const [loading, setLoading] = useState(false);
  const [orgSelectToken, setOrgSelectToken] = useState<string | null>(null);
  const [memberships, setMemberships] = useState<MembershipOption[]>([]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const completeLogin = async (tokens: {
    accessToken: string;
    refreshToken: string;
  }) => {
    setSession(tokens);
    await refreshProfile();
    const returnTo = new URLSearchParams(window.location.search).get("returnTo");
    const safeReturnTo = returnTo?.startsWith("/") && !returnTo.startsWith("//") ? returnTo : null;
    router.replace(safeReturnTo ?? "/dashboard");
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const firebaseToken = await getExistingFcmToken();
      const result = await authApi.login({
        email: data.email,
        password: data.password,
        ...(firebaseToken ? { firebaseToken } : {}),
      });
      if (isOrgSelectionRequired(result)) {
        setOrgSelectToken(result.orgSelectToken);
        setMemberships(result.memberships);
        return;
      }
      await completeLogin(result);
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const onSelectOrg = async (orgId: string) => {
    if (!orgSelectToken) return;
    setLoading(true);
    try {
      const firebaseToken = await getExistingFcmToken();
      const tokens = await authApi.selectOrg({
        orgSelectToken,
        orgId,
        ...(firebaseToken ? { firebaseToken } : {}),
      });
      await completeLogin(tokens);
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white font-bold">
              A
            </div>
            <span className="text-2xl font-bold text-white">ASGN.IN</span>
          </div>
          <p className="mt-2 text-indigo-200">Assign. Track. Done.</p>
        </div>
        <div className="relative z-10 space-y-6">
          <h2 className="text-4xl font-bold text-white leading-tight">
            Task management built for Indian teams
          </h2>
          <p className="text-indigo-200 text-lg max-w-md">
            Trusted by CA firms, logistics companies, and operations teams
            across India.
          </p>
        </div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 h-64 w-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-20 left-10 h-48 w-48 rounded-full bg-violet-300 blur-3xl" />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold">
              A
            </div>
            <h1 className="mt-2 text-2xl font-bold text-indigo-600">ASGN.IN</h1>
            <p className="text-sm text-muted-foreground">
              Assign. Track. Done.
            </p>
          </div>

          {orgSelectToken ? (
            <>
              <div>
                <h2 className="text-2xl font-bold">Choose a workspace</h2>
                <p className="mt-1 text-muted-foreground">
                  You belong to more than one organization. Pick one to
                  continue.
                </p>
              </div>
              <div className="space-y-2">
                {memberships.map((m) => (
                  <button
                    key={m.orgId}
                    type="button"
                    disabled={loading}
                    onClick={() => onSelectOrg(m.orgId)}
                    className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left text-sm hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <span className="font-medium">{m.orgName}</span>
                    <span className="capitalize text-muted-foreground">
                      {m.role.replace(/_/g, " ")}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="w-full text-sm text-indigo-600 hover:underline"
                onClick={() => setOrgSelectToken(null)}
              >
                Back to sign in
              </button>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-2xl font-bold">Welcome back</h2>
                <p className="mt-1 text-muted-foreground">
                  Sign in to your account
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  floating
                  error={errors.email?.message}
                  {...register("email")}
                />
                <Input
                  label="Password"
                  type="password"
                  floating
                  error={errors.password?.message}
                  {...register("password")}
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm">
                    <Controller
                      name="remember"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          checked={field.value ?? false}
                          onCheckedChange={field.onChange}
                          onBlur={field.onBlur}
                          ref={field.ref}
                        />
                      )}
                    />
                    Remember me
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Button
                  type="submit"
                  className="w-full cursor-pointer"
                  loading={loading}
                >
                  Sign in
                </Button>
              </form>
            </>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" type="button">
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google
            </Button>
            <Button variant="outline" type="button">
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z"
                />
              </svg>
              Microsoft
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="text-indigo-600 font-medium hover:underline dark:text-indigo-400"
            >
              Start free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
