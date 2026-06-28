"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PRICING_PLANS } from "@/lib/constants";
import {
  CheckSquare,
  BarChart2,
  Star,
  ArrowRight,
  Play,
  Users,
  Zap,
  Shield,
} from "lucide-react";

const features = [
  { icon: CheckSquare, title: "Task Management", desc: "Kanban, list, calendar, and timeline views with drag-and-drop." },
  { icon: Zap, title: "Real-time Tracking", desc: "Live updates, notifications, and team activity feeds." },
  { icon: Star, title: "Performance Rating", desc: "5-star task ratings and automated performance scorecards." },
];

const steps = [
  { step: "1", title: "Create your workspace", desc: "Sign up free and invite your team in minutes." },
  { step: "2", title: "Assign & organize tasks", desc: "Create projects, set priorities, and assign work." },
  { step: "3", title: "Track & deliver", desc: "Monitor progress, meet deadlines, and celebrate wins." },
];

const testimonials = [
  { name: "Rajesh Kumar", role: "CA Firm Partner, Ahmedabad", quote: "ASGN.IN transformed how our 25-person team manages client deliverables. SLA tracking alone saved us 10 hours/week." },
  { name: "Meera Shah", role: "Ops Head, LogiTrack", quote: "Finally a task tool built for Indian operations teams. The pricing in INR and local support made all the difference." },
  { name: "Arjun Desai", role: "Agency Founder", quote: "We switched from ClickUp and never looked back. Cleaner UI, faster, and our team actually uses it daily." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/landing" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">A</div>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">ASGN.IN</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm">
            <Link href="#features" className="text-muted-foreground hover:text-foreground">Features</Link>
            <Link href="/pricing" className="text-muted-foreground hover:text-foreground">Pricing</Link>
            <Link href="#testimonials" className="text-muted-foreground hover:text-foreground">Testimonials</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground hidden sm:inline">Sign in</Link>
            <Link href="/register"><Button size="sm">Start Free</Button></Link>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-indigo-600 dark:text-indigo-400 font-medium text-sm mb-4">Assign. Track. Done.</p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                Task management for{" "}
                <span className="text-indigo-600 dark:text-indigo-400">Indian teams</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground max-w-lg">
                The modern workspace for CA firms, logistics companies, agencies, and operations teams. Premium, fast, and mobile-first.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/register">
                  <Button size="lg" className="gap-2">
                    Start Free <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="gap-2">
                  <Play className="h-4 w-4" /> Watch Demo
                </Button>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Free forever · No credit card required</p>
            </div>
            <div className="relative">
              <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-violet-50 p-2 shadow-2xl dark:border-slate-700 dark:from-indigo-950 dark:to-violet-950">
                <div className="rounded-xl bg-white dark:bg-slate-800 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-rose-400" />
                    <div className="h-3 w-3 rounded-full bg-amber-400" />
                    <div className="h-3 w-3 rounded-full bg-emerald-400" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3 space-y-2">
                        <div className="h-2 w-2/3 rounded bg-indigo-200 dark:bg-indigo-800" />
                        <div className="h-8 rounded bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700" />
                        <div className="h-8 rounded bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 right-0 h-[500px] w-[500px] rounded-full bg-indigo-100/50 blur-3xl dark:bg-indigo-900/20" />
        </div>
      </section>

      <section className="border-y border-slate-100 bg-slate-50 py-12 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm text-muted-foreground mb-6">Trusted by 500+ teams across India</p>
          <div className="flex flex-wrap justify-center gap-8 opacity-60">
            {["Paygence", "LogiTrack", "CA Partners", "AgencyOne", "OpsHub"].map((name) => (
              <span key={name} className="text-lg font-bold text-slate-400">{name}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold">Everything your team needs</h2>
            <p className="text-muted-foreground mt-3">Powerful features, beautifully designed</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border border-slate-100 bg-white p-8 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-900/30">
                  <f.icon className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.step} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white font-bold text-lg">
                  {s.step}
                </div>
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">Loved by teams everywhere</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
                <p className="text-sm italic">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-4">
                  <p className="font-medium text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
          <p className="text-center text-muted-foreground mb-12">Start free, upgrade when you&apos;re ready</p>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {PRICING_PLANS.slice(0, 3).map((plan) => (
              <div key={plan.name} className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 text-center">
                <h3 className="font-semibold">{plan.name}</h3>
                <p className="text-3xl font-bold mt-2">₹{plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                <Link href="/pricing"><Button variant="outline" className="mt-4 w-full">Learn more</Button></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-12 text-white">
            <h2 className="text-3xl font-bold">Start for free, no credit card required</h2>
            <p className="mt-3 text-indigo-100">Join 500+ Indian teams already using ASGN.IN</p>
            <Link href="/register">
              <Button size="lg" variant="secondary" className="mt-8 gap-2">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-12 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">A</div>
                <span className="font-bold">ASGN.IN</span>
              </div>
              <p className="text-sm text-muted-foreground">Assign. Track. Done.</p>
            </div>
            {[
              { title: "Product", links: ["Features", "Pricing", "Integrations"] },
              { title: "Company", links: ["About", "Blog", "Careers"] },
              { title: "Legal", links: ["Privacy", "Terms", "Security"] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-medium text-sm mb-3">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}><span className="text-sm text-muted-foreground hover:text-foreground cursor-pointer">{link}</span></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">© 2026 Paygence Business Advisors LLP, Ahmedabad</p>
            <div className="flex gap-4">
              <Users className="h-5 w-5 text-muted-foreground" />
              <Shield className="h-5 w-5 text-muted-foreground" />
              <BarChart2 className="h-5 w-5 text-muted-foreground" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
