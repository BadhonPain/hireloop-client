import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { PricingGrid } from "@/components/billing/pricing-grid"
import { auth } from "@/lib/auth"
import { HireloopApiError } from "@/lib/hireloop-api"
import { getRecruiterWorkspace } from "@/lib/jobs-data"
import { isUserRole } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Billing · Hireloop",
  description: "Manage your Hireloop plan and post more roles.",
}

export default async function RecruiterBillingPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in?next=/dashboard/recruiter/billing")
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "recruiter") {
    redirect(`/dashboard/${isUserRole(role) ? role : "seeker"}`)
  }

  let currentPlan: string | undefined
  let usage:
    | { used: number; limit: number | null; label: string }
    | undefined
  let errorMessage: string | null = null

  try {
    const workspace = await getRecruiterWorkspace(session.user.id)
    currentPlan = workspace.plan
    usage = {
      used: workspace.activeJobCount,
      limit: workspace.activeJobLimit,
      label: "active jobs",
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
          Choose the plan that fits your hiring volume. Upgrade any time to
          publish more roles at once.
        </p>
      </div>

      {errorMessage && (
        <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      <div className="mt-6">
        <PricingGrid
          role="recruiter"
          currentPlan={currentPlan}
          usage={usage}
          cta="checkout"
        />
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Paid plans are billed monthly through Stripe. Your plan updates after
        Stripe confirms your payment.
      </p>
    </div>
  )
}
