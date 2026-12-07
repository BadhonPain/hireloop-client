"use client"

import Link from "next/link"
import { useFormStatus } from "react-dom"
import { Check, Loader2, Lock } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  formatPlanPrice,
  getPlanCatalog,
  PLAN_ORDER,
  type BillingRole,
} from "@/lib/plans"
import { cn } from "@/lib/utils"

const SEEKER_CHECKOUT_PLANS = new Set(["pro", "premium"])

function CheckoutButton({ label }: { label: string }) {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-[#FFA14A] text-[#221407] hover:bg-[#ffb46e]"
    >
      {pending ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <Lock aria-hidden="true" />
      )}
      {pending ? "Redirecting..." : label}
    </Button>
  )
}

type PlanUsage = {
  used: number
  limit: number | null
  label: string
}

export function PricingGrid({
  role,
  currentPlan,
  usage,
  cta = "checkout",
}: {
  role: BillingRole
  currentPlan?: string
  usage?: PlanUsage
  cta?: "checkout" | "signup"
}) {
  const catalog = getPlanCatalog(role)
  const order = PLAN_ORDER[role]
  const currentIndex = currentPlan ? order.indexOf(currentPlan) : -1

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {catalog.map((plan) => {
        const isCurrent = plan.id === currentPlan
        const planIndex = order.indexOf(plan.id)
        const action = isCurrent
          ? "Current plan"
          : currentIndex === -1
            ? plan.priceMonthly === 0
              ? "Get started"
              : "Choose plan"
            : planIndex > currentIndex
              ? "Upgrade"
              : "Downgrade"

        const canCheckout =
          cta === "checkout" &&
          role === "seeker" &&
          currentPlan === "free" &&
          SEEKER_CHECKOUT_PLANS.has(plan.id) &&
          action === "Upgrade"

        return (
          <div
            key={plan.id}
            className={cn(
              "flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm",
              plan.highlight && !isCurrent && "border-[#FFA14A]/40",
              isCurrent && "border-[#FFA14A] ring-1 ring-[#FFA14A]/30"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold">{plan.label}</h3>
              {isCurrent ? (
                <Badge>Current plan</Badge>
              ) : plan.highlight ? (
                <Badge variant="secondary">Most popular</Badge>
              ) : null}
            </div>

            <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>

            <p className="mt-4 flex items-baseline gap-1">
              <span className="text-3xl font-semibold tracking-tight">
                {formatPlanPrice(plan.priceMonthly)}
              </span>
              <span className="text-sm text-muted-foreground">
                {plan.priceMonthly === 0 ? "forever" : "/ month"}
              </span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {plan.limitLabel}
            </p>

            {isCurrent && usage && (
              <div className="mt-4 rounded-xl border border-border bg-muted/40 p-3">
                <p className="text-xs font-medium">Your usage</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {usage.limit === null
                    ? "Unlimited"
                    : `${usage.used} of ${usage.limit} ${usage.label} used`}
                </p>
                {usage.limit !== null && (
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-[#FFA14A]"
                      style={{
                        width: `${Math.min(
                          100,
                          (usage.used / usage.limit) * 100
                        )}%`,
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            <ul className="mt-5 flex-1 space-y-2 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#C86A12] dark:text-[#FFB15C]"
                    aria-hidden="true"
                  />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              {isCurrent ? (
                <Button variant="outline" className="w-full" disabled>
                  Current plan
                </Button>
              ) : cta === "signup" ? (
                <Button
                  className="w-full bg-[#FFA14A] text-[#221407] hover:bg-[#ffb46e]"
                  render={<Link href="/sign-up" />}
                >
                  {action}
                </Button>
              ) : canCheckout ? (
                <form action="/api/checkout_sessions" method="POST">
                  <input type="hidden" name="plan" value={plan.id} />
                  <CheckoutButton label={`Upgrade to ${plan.label}`} />
                </form>
              ) : (
                <Button
                  className="w-full bg-[#FFA14A] text-[#221407] hover:bg-[#ffb46e]"
                  onClick={() => {
                    toast.info(
                      role === "recruiter"
                        ? "Recruiter checkout is coming soon."
                        : "Contact support to change your plan."
                    )
                  }}
                >
                  {action}
                </Button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
