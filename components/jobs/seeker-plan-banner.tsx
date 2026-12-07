import Link from "next/link"
import { TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { SeekerPlanUsage } from "@/lib/jobs"

export function SeekerPlanBanner({ usage }: { usage: SeekerPlanUsage }) {
  if (
    usage.applicationLimit === null ||
    usage.applicationsRemaining === null ||
    usage.applicationsRemaining > 0
  ) {
    return null
  }

  const upgradeTarget = usage.plan === "free" ? "Pro or Premium" : "Premium"

  return (
    <div
      role="status"
      className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#FFA14A]/30 bg-[#FFA14A]/10 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-[#FFA14A]/15 text-[#C86A12] dark:text-[#FFB15C]">
          <TriangleAlert className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold">
            You&apos;ve reached your {usage.planLabel} plan limit
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            You&apos;ve used {usage.applicationsUsed} of{" "}
            {usage.applicationLimit} applications this month. Upgrade to{" "}
            {upgradeTarget} to apply to more roles.
          </p>
        </div>
      </div>

      <Button
        className="shrink-0 bg-[#FFA14A] text-[#221407] hover:bg-[#ffb46e]"
        render={<Link href="/dashboard/seeker/billing" />}
      >
        Upgrade plan
      </Button>
    </div>
  )
}
