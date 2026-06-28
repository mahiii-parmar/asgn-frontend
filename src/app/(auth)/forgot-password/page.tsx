"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Mail } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    toast.success("OTP sent to your email");
    setStep("otp");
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

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.join("").length !== 6) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setStep("password");
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    toast.success("Password updated successfully");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-900">
      <div className="w-full max-w-md">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>

        <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          {step === "email" && (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-900/30 mb-4">
                <Mail className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h2 className="text-xl font-semibold">Forgot password?</h2>
              <p className="mt-1 text-sm text-muted-foreground mb-6">
                Enter your email and we&apos;ll send you a verification code
              </p>
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Button type="submit" className="w-full" loading={loading}>
                  Send OTP
                </Button>
              </form>
            </>
          )}

          {step === "otp" && (
            <>
              <h2 className="text-xl font-semibold">Verify OTP</h2>
              <p className="mt-1 text-sm text-muted-foreground mb-6">
                Enter the 6-digit code sent to {email}
              </p>
              <form onSubmit={handleOtpSubmit} className="space-y-6">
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
                <Button type="submit" className="w-full" loading={loading} disabled={otp.join("").length !== 6}>
                  Verify
                </Button>
                <button type="button" className="w-full text-sm text-indigo-600 hover:underline" onClick={() => setStep("email")}>
                  Resend code
                </button>
              </form>
            </>
          )}

          {step === "password" && (
            <>
              <h2 className="text-xl font-semibold">Set new password</h2>
              <p className="mt-1 text-sm text-muted-foreground mb-6">
                Choose a strong password for your account
              </p>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <Input label="New Password" type="password" required />
                <Input label="Confirm Password" type="password" required />
                <Button type="submit" className="w-full" loading={loading}>
                  Reset Password
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
