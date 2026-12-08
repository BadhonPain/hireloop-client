import { RECRUITER_PLANS, SEEKER_PLANS } from "@/lib/jobs"

export type BillingRole = "seeker" | "recruiter"

export type PlanCatalogItem = {
  id: string
  label: string
  priceMonthly: number
  tagline: string
  limitLabel: string
  features: string[]
  highlight?: boolean
}

export const SEEKER_PLAN_CATALOG: PlanCatalogItem[] = [
  {
    id: "free",
    label: SEEKER_PLANS.free.label,
    priceMonthly: 0,
    tagline: "Start your job search",
    limitLabel: `${SEEKER_PLANS.free.monthlyApplicationLimit} applications / month`,
    features: [
      "Browse every open role",
      "Track application status",
      "Save jobs for later",
    ],
  },
  {
    id: "pro",
    label: SEEKER_PLANS.pro.label,
    priceMonthly: 19,
    tagline: "Apply more, land faster",
    limitLabel: `${SEEKER_PLANS.pro.monthlyApplicationLimit} applications / month`,
    features: [
      "Everything in Free",
      `${SEEKER_PLANS.pro.monthlyApplicationLimit} applications every month`,
      "Priority application support",
    ],
    highlight: true,
  },
  {
    id: "premium",
    label: SEEKER_PLANS.premium.label,
    priceMonthly: 39,
    tagline: "For an always-on search",
    limitLabel: "Unlimited applications",
    features: [
      "Everything in Pro",
      "Unlimited applications",
      "Early access to new roles",
    ],
  },
]

export const RECRUITER_PLAN_CATALOG: PlanCatalogItem[] = [
  {
    id: "free",
    label: RECRUITER_PLANS.free.label,
    priceMonthly: 0,
    tagline: "Try Hireloop",
    limitLabel: `${RECRUITER_PLANS.free.activeJobLimit} active jobs`,
    features: [
      `${RECRUITER_PLANS.free.activeJobLimit} active job posts`,
      "Applicant management",
      "Company profile",
    ],
  },
  {
    id: "growth",
    label: RECRUITER_PLANS.growth.label,
    priceMonthly: 49,
    tagline: "Hire for a growing team",
    limitLabel: `${RECRUITER_PLANS.growth.activeJobLimit} active jobs`,
    features: [
      "Everything in Free",
      `${RECRUITER_PLANS.growth.activeJobLimit} active job posts`,
      "Priority support",
    ],
    highlight: true,
  },
  {
    id: "enterprise",
    label: RECRUITER_PLANS.enterprise.label,
    priceMonthly: 149,
    tagline: "Scale your hiring",
    limitLabel: `${RECRUITER_PLANS.enterprise.activeJobLimit} active jobs`,
    features: [
      "Everything in Growth",
      `${RECRUITER_PLANS.enterprise.activeJobLimit} active job posts`,
      "Dedicated account manager",
    ],
  },
]

export const PLAN_ORDER: Record<BillingRole, string[]> = {
  seeker: SEEKER_PLAN_CATALOG.map((plan) => plan.id),
  recruiter: RECRUITER_PLAN_CATALOG.map((plan) => plan.id),
}

export function getPlanCatalog(role: BillingRole): PlanCatalogItem[] {
  return role === "seeker" ? SEEKER_PLAN_CATALOG : RECRUITER_PLAN_CATALOG
}

export function formatPlanPrice(priceMonthly: number): string {
  return priceMonthly === 0 ? "$0" : `$${priceMonthly}`
}
