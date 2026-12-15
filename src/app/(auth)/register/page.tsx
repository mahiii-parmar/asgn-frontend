"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores";
import { toast } from "sonner";
import { authApi } from "@/lib/auth-api";
import { ApiError } from "@/lib/api-client";

const step1Schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  mobile: z.string().min(10, "Valid mobile number required"),
});

const step2Schema = z.object({
  company: z.string().min(2, "Company name is required"),
  size: z.string().min(1, "Select company size"),
  industry: z.string().min(1, "Select industry"),
});

const step3Schema = z.object({
  invites: z.string().optional(),
  terms: z.boolean().refine((accepted) => accepted, "You must accept the terms"),
});

type Step1 = z.infer<typeof step1Schema>;
type Step2 = z.infer<typeof step2Schema>;
type Step3 = z.infer<typeof step3Schema>;

/** 1 personal info, 2 verify OTP, 3 company details, 4 invite teammates */
type Step = 1 | 2 | 3 | 4;

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", met: password.length >= 8 },
    { label: "Uppercase", met: /[A-Z]/.test(password) },
    { label: "Number", met: /\d/.test(password) },
    { label: "Special char", met: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.met).length;

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              i <= score
                ? score <= 1 ? "bg-rose-500" : score <= 2 ? "bg-amber-500" : score <= 3 ? "bg-blue-500" : "bg-emerald-500"
                : "bg-slate-200 dark:bg-slate-700"
            )}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {checks.map((c) => (
          <span key={c.label} className={cn("text-xs", c.met ? "text-emerald-600" : "text-muted-foreground")}>
            {c.met ? "✓" : "○"} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const [step, setStep] = useState<Step>(1);
  const [formData, setFormData] = useState<Partial<Step1 & Step2 & Step3>>({});
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [invitationToken, setInvitationToken] = useState<string | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  const form1 = useForm<Step1>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2>({ resolver: zodResolver(step2Schema) });
  const form3 = useForm<Step3>({
    resolver: zodResolver(step3Schema),
    defaultValues: { terms: false },
  });

  useEffect(() => {
    setInvitationToken(new URLSearchParams(window.location.search).get("invitationToken"));
  }, []);

  const handleStep1 = async (data: Step1) => {
    setLoading(true);
    try {
      await authApi.register({
        email: data.email,
        password: data.password,
        fullName: data.name,
        phone: data.mobile,
      });
      setFormData((prev) => ({ ...prev, ...data }));
      setStep(2);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const code = otp.join("");
    if (code.length !== 6 || !formData.email || !formData.password) return;
    setLoading(true);
    try {
      await authApi.verifyOtp({ email: formData.email, otp: code });
      // Create the organization and receive an org-scoped session in step 3.
      setEmailVerified(true);
      setStep(3);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!formData.email) return;
    try {
      await authApi.resendOtp({ email: formData.email, purpose: "email_verification" });
      toast.success("A new code has been sent to your email");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not resend the code.");
    }
  };

  const handleStep2 = async (data: Step2) => {
    setLoading(true);
    try {
      if (!formData.email || !formData.password) throw new Error("Registration details are missing. Please start again.");
      const tokens = await authApi.completeRegistration({
        email: formData.email,
        password: formData.password,
        organizationName: data.company,
        timezone: "Asia/Kolkata",
      });
      setSession(tokens);
      setFormData((prev) => ({ ...prev, ...data }));
      setStep(4);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not set up your organization.");
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptInvitation = async () => {
    if (!invitationToken || !formData.email || !formData.password || !emailVerified) return;
    setLoading(true);
    try {
      const tokens = await authApi.completeRegistration({
        email: formData.email,
        password: formData.password,
        invitationToken,
      });
      setSession(tokens);
      await refreshProfile();
      router.replace("/dashboard");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not accept this invitation.");
    } finally {
      setLoading(false);
    }
  };

  const handleStep3 = async (data: Step3) => {
    setLoading(true);
    try {
      const emails = (data.invites ?? "")
        .split(/[\n,]/)
        .map((e) => e.trim())
        .filter((e) => /\S+@\S+\.\S+/.test(e));

      if (emails.length > 0) {
        try {
          await authApi.inviteMembers({ emails, role: "employee" });
        } catch {
          toast.error("Some invites could not be sent — you can retry from Team settings.");
        }
      }

      await refreshProfile();
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-900">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold">A</div>
            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">ASGN.IN</span>
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors",
                    step >= s ? "bg-indigo-600 text-white" : "bg-slate-100 text-muted-foreground dark:bg-slate-700"
                  )}
                >
                  {s}
                </div>
                {s < 4 && (
                  <div className={cn("flex-1 h-0.5 mx-2", step > s ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-700")} />
                )}
              </div>
            ))}
          </div>

          {step === 1 && (
            <form onSubmit={form1.handleSubmit(handleStep1)} className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
              <Input label="Full Name" error={form1.formState.errors.name?.message} {...form1.register("name")} />
              <Input label="Email" type="email" error={form1.formState.errors.email?.message} {...form1.register("email")} />
              <Input label="Password" type="password" error={form1.formState.errors.password?.message} {...form1.register("password")} />
              <PasswordStrength password={form1.watch("password") || ""} />
              <Input label="Mobile Number" error={form1.formState.errors.mobile?.message} {...form1.register("mobile")} />
              <Button type="submit" className="w-full" loading={loading}>Continue</Button>
            </form>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold">Verify your email</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter the 6-digit code sent to {formData.email}
                </p>
              </div>
              <div className="flex gap-2 justify-center">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    className="h-12 w-10 rounded-lg border border-slate-200 text-center text-lg font-semibold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none dark:border-slate-700 dark:bg-slate-900"
                    aria-label={`OTP digit ${i + 1}`}
                  />
                ))}
              </div>
              <Button
                type="button"
                className="w-full"
                loading={loading}
                disabled={otp.join("").length !== 6}
                onClick={handleVerifyOtp}
              >
                Verify
              </Button>
              <button type="button" className="w-full text-sm text-indigo-600 hover:underline" onClick={handleResendOtp}>
                Resend code
              </button>
            </div>
          )}

          {step === 3 && (
            invitationToken ? (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Join your team</h2>
                <p className="text-sm text-muted-foreground">Your email is verified. Accept the invitation to join the organization.</p>
                <Button type="button" className="w-full" loading={loading} disabled={!emailVerified} onClick={handleAcceptInvitation}>Accept invitation</Button>
              </div>
            ) : (
              <form onSubmit={form2.handleSubmit(handleStep2)} className="space-y-4">
                <h2 className="text-xl font-semibold mb-4">Company Details</h2>
                <Input label="Company Name" error={form2.formState.errors.company?.message} {...form2.register("company")} />
                <div>
                  <label className="text-sm font-medium">Company Size</label>
                  <Select onValueChange={(v) => form2.setValue("size", v)}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select size" /></SelectTrigger>
                    <SelectContent>
                      {["1-10", "11-50", "51-200", "201-500", "500+"].map((s) => <SelectItem key={s} value={s}>{s} employees</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Industry</label>
                  <Select onValueChange={(v) => form2.setValue("industry", v)}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>
                      {["CA / Finance", "Logistics", "Agency", "IT / Software", "Manufacturing", "Other"].map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full" loading={loading}>Continue</Button>
              </form>
            )
          )}

          {step === 4 && (
            <form onSubmit={form3.handleSubmit(handleStep3)} className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Invite Teammates</h2>
              <p className="text-sm text-muted-foreground">Optional — you can skip and invite later</p>
              <textarea
                className="w-full rounded-lg border border-slate-200 p-3 text-sm min-h-[100px] dark:border-slate-700 dark:bg-slate-900"
                placeholder="Enter email addresses, one per line"
                {...form3.register("invites")}
              />
              <div className="space-y-1">
                <label className="flex items-start gap-2 text-sm">
                  <Controller
                    name="terms"
                    control={form3.control}
                    render={({ field }) => (
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        className="mt-0.5"
                      />
                    )}
                  />
                  <span>I agree to the <Link href="#" className="text-indigo-600 underline">Terms of Service</Link> and <Link href="#" className="text-indigo-600 underline">Privacy Policy</Link></span>
                </label>
              </div>
              {form3.formState.errors.terms && (
                <p className="text-xs text-rose-500">{form3.formState.errors.terms.message}</p>
              )}
              <div className="flex gap-3">
                <Button type="submit" className="flex-1" loading={loading}>Create Account</Button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
