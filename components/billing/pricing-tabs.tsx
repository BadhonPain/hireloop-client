"use client"

import { useState } from "react"

import { PricingGrid } from "@/components/billing/pricing-grid"
import type { BillingRole } from "@/lib/plans"
import { cn } from "@/lib/utils"

const roles: { id: BillingRole; label: string }[] = [
  { id: "seeker", label: "For job seekers" },
  { id: "recruiter", label: "For recruiters" },
]

export function PricingTabs() {
  const [role, setRole] = useState<BillingRole>("seeker")

  return (
    <div>
      <div
        role="tablist"
        aria-label="Choose a plan type"
        className="mx-auto flex w-fit rounded-full border border-border bg-card p-1"
      >
        {roles.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={role === item.id}
            onClick={() => setRole(item.id)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              role === item.id
                ? "bg-[#FFA14A] text-[#221407]"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <PricingGrid role={role} cta="signup" />
      </div>
    </div>
  )
}
