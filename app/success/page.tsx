import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import Stripe from "stripe"

import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { isUserRole } from "@/lib/roles"
import { stripe } from "@/lib/stripe"

export const metadata: Metadata = {
  title: "Payment successful · Hireloop",
  description: "Thanks for upgrading your Hireloop plan.",
}

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>
}) {
  const params = await searchParams
  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0]
    : params.session_id

  const session = await auth.api.getSession({ headers: await headers() })
  const role = (session?.user as { role?: unknown } | undefined)?.role
  const billingHref =
    isUserRole(role) && role === "recruiter"
      ? "/dashboard/recruiter/billing"
      : "/dashboard/seeker/billing"
  let paymentConfirmed = false
  let checkoutPlan: string | undefined
  let verificationUnavailable = false

  if (session?.user && sessionId?.startsWith("cs_")) {
    try {
      const checkoutSession =
        await stripe.checkout.sessions.retrieve(sessionId)
      const belongsToUser =
        checkoutSession.client_reference_id === session.user.id &&
        checkoutSession.metadata?.userId === session.user.id

      if (belongsToUser && checkoutSession.mode === "subscription") {
        paymentConfirmed =
          checkoutSession.status === "complete" &&
          ["paid", "no_payment_required"].includes(
            checkoutSession.payment_status
          )
        checkoutPlan = checkoutSession.metadata?.plan
      }
    } catch (error) {
      if (error instanceof Stripe.errors.StripeInvalidRequestError) {
        verificationUnavailable = true
      } else {
        throw error
      }
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-500">
        <CheckCircle2 className="size-8" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">
        {paymentConfirmed
          ? "Payment successful"
          : verificationUnavailable
            ? "Payment could not be verified"
            : "Payment confirmation pending"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {paymentConfirmed
          ? `Your ${checkoutPlan ?? "paid"} plan payment is confirmed. Your account will update shortly.`
          : verificationUnavailable
            ? "We couldn't find that Checkout session. Check your billing page or contact support if you were charged."
            : session?.user
              ? "Stripe has not confirmed this payment yet. Your plan will update after confirmation."
              : "Sign in to verify your payment and see your updated plan."}
      </p>

      {sessionId && paymentConfirmed && (
        <p className="mt-4 max-w-full truncate rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Checkout reference: <span className="font-mono">{sessionId}</span>
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button
          render={
            <Link
              href={
                session?.user
                  ? billingHref
                  : `/sign-in?next=${encodeURIComponent(`/success?session_id=${sessionId ?? ""}`)}`
              }
            />
          }
        >
          {session?.user ? "View billing" : "Sign in"}
        </Button>
        <Button variant="outline" render={<Link href="/jobs" />}>
          Browse jobs
        </Button>
      </div>
    </main>
  )
}
