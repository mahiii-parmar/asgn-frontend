"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PRICING_PLANS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Check, ChevronDown } from "lucide-react";

const faqs = [
  { q: "Can I switch plans anytime?", a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately." },
  { q: "Is there a free trial?", a: "Our Free plan is available forever with no credit card required. Paid plans include a 14-day free trial." },
  { q: "Do you offer discounts for NGOs?", a: "Yes, we offer 50% off for registered NGOs and educational institutions. Contact us for details." },
  { q: "What payment methods do you accept?", a: "We accept UPI, credit/debit cards, net banking, and international cards via Razorpay." },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <nav className="border-b border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/landing" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">A</div>
            <span className="font-bold text-indigo-600 dark:text-indigo-400">ASGN.IN</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">Sign in</Link>
            <Link href="/register"><Button size="sm">Start Free</Button></Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold">Simple, transparent pricing</h1>
          <p className="text-muted-foreground mt-3 text-lg">Plans that scale with your team. All prices in INR.</p>
          <div className="flex items-center justify-center gap-3 mt-8">
            <span className={cn("text-sm", !annual && "font-medium")}>Monthly</span>
            <button
              onClick={() => setAnnual(!annual)}
              className={cn(
                "relative h-6 w-11 rounded-full transition-colors",
                annual ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-600"
              )}
              aria-label="Toggle annual billing"
            >
              <span className={cn(
                "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
                annual ? "translate-x-5" : "translate-x-0.5"
              )} />
            </button>
            <span className={cn("text-sm", annual && "font-medium")}>
              Annual <span className="text-emerald-600">(Save 20%)</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {PRICING_PLANS.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "rounded-2xl border bg-white p-6 dark:bg-slate-800 flex flex-col",
                plan.highlighted
                  ? "border-indigo-500 ring-2 ring-indigo-500/20 relative"
                  : "border-slate-100 dark:border-slate-700"
              )}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-medium px-3 py-1 rounded-full">
                  Most Popular
                </span>
              )}
              <h3 className="font-semibold text-lg">{plan.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
              <div className="mt-4 mb-6">
                {plan.price !== null ? (
                  <>
                    <span className="text-3xl font-bold">
                      ₹{annual ? plan.annualPrice : plan.price}
                    </span>
                    <span className="text-sm text-muted-foreground">/user/mo</span>
                  </>
                ) : (
                  <span className="text-2xl font-bold">Custom</span>
                )}
              </div>
              <ul className="space-y-2 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href={plan.name === "Enterprise" ? "#" : "/register"}>
                <Button
                  className="w-full"
                  variant={plan.highlighted ? "default" : "outline"}
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-20 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-xl border border-slate-100 bg-white dark:border-slate-700 dark:bg-slate-800">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between p-4 text-left"
                >
                  <span className="font-medium text-sm">{faq.q}</span>
                  <ChevronDown className={cn("h-4 w-4 transition-transform", openFaq === i && "rotate-180")} />
                </button>
                {openFaq === i && (
                  <p className="px-4 pb-4 text-sm text-muted-foreground">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
