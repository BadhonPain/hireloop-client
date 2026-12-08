import { NextResponse } from "next/server"
import Stripe from "stripe"

import {
  updateRecruiterPlanFromStripe,
  updateSeekerPlanFromStripe,
} from "@/lib/hireloop-api"
import { stripe } from "@/lib/stripe"
import { isRecruiterPlan, isSeekerPlan } from "@/lib/jobs"

function getStripeId(value: string | { id: string } | null): string | null {
  return typeof value === "string" ? value : value?.id ?? null
}

async function syncSubscription(
  subscription: Stripe.Subscription,
  event: Stripe.Event
) {
  const userId = subscription.metadata.userId
  const plan = subscription.metadata.plan
  const role = subscription.metadata.role ?? "seeker"

  if (!userId || (role !== "seeker" && role !== "recruiter")) {
    console.error("Ignoring Stripe subscription without valid Hireloop metadata.", {
      eventId: event.id,
      subscriptionId: subscription.id,
    })
    return
  }

  const hasAccess = ["active", "trialing"].includes(subscription.status)
  const update = {
    userId,
    customerId: getStripeId(subscription.customer),
    subscriptionId: subscription.id,
    subscriptionStatus: subscription.status,
    eventId: event.id,
    eventCreated: event.created,
  }

  if (role === "seeker") {
    if (!isSeekerPlan(plan) || plan === "free") {
      console.error("Ignoring Stripe subscription without valid seeker plan metadata.", {
        eventId: event.id,
        subscriptionId: subscription.id,
      })
      return
    }

    await updateSeekerPlanFromStripe({
      ...update,
      plan: hasAccess ? plan : "free",
    })
    return
  }

  if (!isRecruiterPlan(plan) || plan === "free") {
    console.error("Ignoring Stripe subscription without valid recruiter plan metadata.", {
      eventId: event.id,
      subscriptionId: subscription.id,
    })
    return
  }

  await updateRecruiterPlanFromStripe({
    ...update,
    plan: hasAccess ? plan : "free",
  })
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not configured.")
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 500 }
    )
  }

  const signature = request.headers.get("stripe-signature")
  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature." },
      { status: 400 }
    )
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      signature,
      webhookSecret
    )
  } catch (error) {
    console.error("Stripe webhook signature verification failed.", error)
    return NextResponse.json(
      { error: "Invalid Stripe webhook signature." },
      { status: 400 }
    )
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const checkoutSession = event.data.object
      const userId = checkoutSession.metadata?.userId
      const plan = checkoutSession.metadata?.plan
      const role = checkoutSession.metadata?.role ?? "seeker"
      const subscriptionId = getStripeId(checkoutSession.subscription)

      if (
        checkoutSession.mode !== "subscription" ||
        checkoutSession.status !== "complete" ||
        !["paid", "no_payment_required"].includes(
          checkoutSession.payment_status
        )
      ) {
        return NextResponse.json({ received: true })
      }

      const validPlan =
        role === "seeker"
          ? isSeekerPlan(plan) && plan !== "free"
          : role === "recruiter"
            ? isRecruiterPlan(plan) && plan !== "free"
            : false

      if (
        !userId ||
        checkoutSession.client_reference_id !== userId ||
        !validPlan ||
        !subscriptionId
      ) {
        console.error("Completed Stripe Checkout session has invalid Hireloop metadata.", {
          eventId: event.id,
          checkoutSessionId: checkoutSession.id,
        })
        return NextResponse.json(
          { error: "Invalid checkout session metadata." },
          { status: 400 }
        )
      }

      const subscription = await stripe.subscriptions.retrieve(subscriptionId)
      const subscriptionRole = subscription.metadata.role ?? "seeker"
      if (
        subscription.metadata.userId !== userId ||
        subscription.metadata.plan !== plan ||
        subscriptionRole !== role
      ) {
        console.error("Stripe subscription metadata does not match its Checkout session.", {
          eventId: event.id,
          subscriptionId,
        })
        return NextResponse.json(
          { error: "Invalid subscription metadata." },
          { status: 400 }
        )
      }

      await syncSubscription(subscription, event)
    } else if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      await syncSubscription(event.data.object, event)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Failed to process Stripe webhook.", error)
    return NextResponse.json(
      { error: "Stripe webhook processing failed." },
      { status: 500 }
    )
  }
}
