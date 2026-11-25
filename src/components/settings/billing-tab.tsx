"use client";

import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/shared/badge";
import { ErrorState, LoadingSkeleton } from "@/components/shared/empty-state";
import { useBilling, useSubscribe } from "@/hooks/use-settings";
import { useSessionRole } from "@/hooks/use-team";
import { cn } from "@/lib/utils";

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function BillingTab() {
  const { plans, subscription, invoices } = useBilling();
  const subscribe = useSubscribe();
  const isAdmin = useSessionRole() === "org_admin";
  const current = subscription.data;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 dark:border-indigo-800 dark:bg-indigo-900/20">
        <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium">Current Plan</p>
        {subscription.isError ? (
          <ErrorState error={subscription.error} onRetry={() => subscription.refetch()} className="py-4" />
        ) : subscription.isPending ? (
          <LoadingSkeleton className="mt-2 h-8 w-40" />
        ) : current ? (
          <>
            <p className="text-2xl font-bold mt-1">{current.plan.name}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {INR.format(current.billingCycle === "yearly" ? current.plan.priceInrYearly : current.plan.priceInrMonthly)}
              /user/{current.billingCycle === "yearly" ? "year" : "month"} · {current.seats} seat{current.seats === 1 ? "" : "s"} ·{" "}
              <span className="capitalize">{current.status.replace("_", " ")}</span>
              {current.currentPeriodEnd && ` · renews ${format(new Date(current.currentPeriodEnd), "d MMM yyyy")}`}
            </p>
          </>
        ) : (
          <>
            <p className="text-2xl font-bold mt-1">No subscription</p>
            <p className="text-sm text-muted-foreground mt-1">Choose a plan below to subscribe.</p>
          </>
        )}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="font-semibold mb-4">Plans</h3>
        {plans.isError ? (
          <ErrorState error={plans.error} onRetry={() => plans.refetch()} />
        ) : !plans.data ? (
          <LoadingSkeleton className="h-32 w-full" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {plans.data.map((p) => {
              const isCurrent = current?.plan.code === p.code;
              return (
                <div
                  key={p.id}
                  className={cn(
                    "rounded-xl border p-4",
                    isCurrent ? "border-indigo-400 bg-indigo-50/50 dark:bg-indigo-900/10" : "border-slate-200 dark:border-slate-700"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{p.name}</p>
                    {isCurrent && <Badge>Current</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {p.priceInrMonthly === 0 ? "Free" : `${INR.format(p.priceInrMonthly)}/user/month`}
                  </p>
                  {isAdmin && !isCurrent && !current && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-3 w-full"
                      loading={subscribe.isPending && subscribe.variables?.planCode === p.code}
                      disabled={subscribe.isPending}
                      onClick={() => subscribe.mutate({ planCode: p.code, billingCycle: "monthly" })}
                    >
                      Choose
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {!isAdmin && <p className="mt-3 text-xs text-muted-foreground">Only organization admins can change the plan.</p>}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h3 className="font-semibold mb-4">Invoice History</h3>
        {invoices.isError ? (
          <ErrorState error={invoices.error} onRetry={() => invoices.refetch()} />
        ) : !invoices.data ? (
          <LoadingSkeleton className="h-20 w-full" />
        ) : invoices.data.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No invoices yet.</p>
        ) : (
          invoices.data.data.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between gap-4 py-3 border-b border-slate-50 dark:border-slate-800 last:border-0">
              <div>
                <p className="text-sm">{format(new Date(inv.issuedAt), "d MMM yyyy")}</p>
                <p className="text-xs text-muted-foreground">{inv.invoiceNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{INR.format(inv.totalInr)}</p>
                <p className="text-xs text-muted-foreground capitalize">{inv.status}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
