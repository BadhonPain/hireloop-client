import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { PricingGrid } from "@/components/billing/pricing-grid"
import { auth } from "@/lib/auth"
import { HireloopApiError } from "@/lib/hireloop-api"
import { getSeekerApplications } from "@/lib/jobs-data"
import { isUserRole } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Billing · Hireloop",
  description: "Manage your Hireloop plan and upgrade your job search.",
}

export default async function SeekerBillingPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in?next=/dashboard/seeker/billing")
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "seeker") {
    redirect(`/dashboard/${isUserRole(role) ? role : "seeker"}`)
  }

  let currentPlan: string | undefined
  let usage:
    | { used: number; limit: number | null; label: string }
    | undefined
  let errorMessage: string | null = null

  try {
    const result = await getSeekerApplications(session.user.id)
    currentPlan = result.plan
    usage = {
      used: result.applicationsUsed,
      limit: result.applicationLimit,
      label: "applications this month",
    }
  } catch (error) {
    errorMessage =
      error instanceof HireloopApiError
        ? error.message
        : "We couldn't load your current plan right now. Please try again."
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Billing
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          Plans &amp; pricing
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Choose the plan that fits your job search. Upgrade any time as your
          search picks up.
        </p>
      </div>

      {errorMessage && (
        <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      <div className="mt-6">
        <PricingGrid
          role="seeker"
          currentPlan={currentPlan}
          usage={usage}
          cta="checkout"
        />
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Secure checkout is coming soon. You&apos;ll be able to pay with Stripe
        from this page.
      </p>
    </div>
  )
}
