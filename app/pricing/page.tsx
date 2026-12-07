import type { Metadata } from "next"

import { PricingTabs } from "@/components/billing/pricing-tabs"

export const metadata: Metadata = {
  title: "Pricing · Hireloop",
  description:
    "Simple plans for job seekers and hiring teams. Start free and upgrade when you need more.",
}

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-16">
      <div className="text-center">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Pricing
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Plans that grow with you
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          Whether you&apos;re searching for your next role or building a team,
          start free and upgrade when you need more.
        </p>
      </div>

      <div className="mt-8">
        <PricingTabs />
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Paid job seeker plans are billed monthly through secure Stripe checkout
        from your dashboard.
      </p>
    </main>
  )
}
