"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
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
  terms: z.literal(true, { message: "You must accept the terms" }),
});

type Step1 = z.infer<typeof step1Schema>;
type Step2 = z.infer<typeof step2Schema>;
type Step3 = z.infer<typeof step3Schema>;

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
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Step1 & Step2 & Step3>>({});
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const form1 = useForm<Step1>({ resolver: zodResolver(step1Schema) });
  const form2 = useForm<Step2>({ resolver: zodResolver(step2Schema) });
  const form3 = useForm<Step3>({ resolver: zodResolver(step3Schema) });

  const handleStep1 = (data: Step1) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setStep(2);
  };

  const handleStep2 = (data: Step2) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setStep(3);
  };

  const handleStep3 = async (data: Step3) => {
    setFormData((prev) => ({ ...prev, ...data }));
    login(formData.email || "");
    router.push("/dashboard");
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
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors",
                    step >= s ? "bg-indigo-600 text-white" : "bg-slate-100 text-muted-foreground dark:bg-slate-700"
                  )}
                >
                  {s}
                </div>
                {s < 3 && (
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
              <Button type="submit" className="w-full">Continue</Button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={form2.handleSubmit(handleStep2)} className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Company Details</h2>
              <Input label="Company Name" error={form2.formState.errors.company?.message} {...form2.register("company")} />
              <div>
                <label className="text-sm font-medium">Company Size</label>
                <Select onValueChange={(v) => form2.setValue("size", v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select size" /></SelectTrigger>
                  <SelectContent>
                    {["1-10", "11-50", "51-200", "201-500", "500+"].map((s) => (
                      <SelectItem key={s} value={s}>{s} employees</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Industry</label>
                <Select onValueChange={(v) => form2.setValue("industry", v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select industry" /></SelectTrigger>
                  <SelectContent>
                    {["CA / Finance", "Logistics", "Agency", "IT / Software", "Manufacturing", "Other"].map((i) => (
                      <SelectItem key={i} value={i}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
                <Button type="submit" className="flex-1">Continue</Button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={form3.handleSubmit(handleStep3)} className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Invite Teammates</h2>
              <p className="text-sm text-muted-foreground">Optional — you can skip and invite later</p>
              <textarea
                className="w-full rounded-lg border border-slate-200 p-3 text-sm min-h-[100px] dark:border-slate-700 dark:bg-slate-900"
                placeholder="Enter email addresses, one per line"
                {...form3.register("invites")}
              />
              <label className="flex items-start gap-2 text-sm">
                <Checkbox {...form3.register("terms")} className="mt-0.5" />
                <span>I agree to the <Link href="#" className="text-indigo-600 underline">Terms of Service</Link> and <Link href="#" className="text-indigo-600 underline">Privacy Policy</Link></span>
              </label>
              {form3.formState.errors.terms && (
                <p className="text-xs text-rose-500">{form3.formState.errors.terms.message}</p>
              )}
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1">Back</Button>
                <Button type="submit" className="flex-1">Create Account</Button>
              </div>
              <Button type="button" variant="ghost" className="w-full text-muted-foreground" onClick={() => form3.handleSubmit(handleStep3)()}>
                Skip for now
              </Button>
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
