import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  BadgeCheck,
  FileText,
  Search,
  Timer,
  type LucideIcon,
} from "lucide-react"

import { SeekerApplicationCard } from "@/components/jobs/seeker-application-card"
import { SeekerPlanBanner } from "@/components/jobs/seeker-plan-banner"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { HireloopApiError } from "@/lib/hireloop-api"
import { getSeekerApplications } from "@/lib/jobs-data"
import type { JobSeekerApplication, SeekerPlanUsage } from "@/lib/jobs"
import { isUserRole } from "@/lib/roles"

export const metadata: Metadata = {
  title: "Seeker dashboard · Hireloop",
  description: "Track your applications and discover your next role.",
}

const RECENT_APPLICATION_LIMIT = 3

function StatCard({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon
  value: number
  label: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <span className="grid size-9 place-items-center rounded-xl bg-[#FFA14A]/12 text-[#C86A12] dark:text-[#FFB15C]">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="mt-3 text-2xl font-semibold tracking-tight">
        {value.toLocaleString()}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

export default async function SeekerDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in?next=/dashboard/seeker")
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "seeker") {
    redirect(`/dashboard/${isUserRole(role) ? role : "seeker"}`)
  }

  let applications: JobSeekerApplication[] = []
  let planUsage: SeekerPlanUsage | null = null
  let errorMessage: string | null = null

  try {
    const result = await getSeekerApplications(session.user.id)
    applications = result.applications
    planUsage = {
      plan: result.plan,
      planLabel: result.planLabel,
      applicationLimit: result.applicationLimit,
      applicationsUsed: result.applicationsUsed,
      applicationsRemaining: result.applicationsRemaining,
    }
  } catch (error) {
    errorMessage =
      error instanceof HireloopApiError
        ? error.message
        : "We couldn't load your applications right now. Please try again."
  }

  const inProgress = applications.filter((application) =>
    ["applied", "under-review", "shortlisted"].includes(application.status)
  ).length
  const offers = applications.filter(
    (application) => application.status === "offered"
  ).length
  const recentApplications = applications.slice(0, RECENT_APPLICATION_LIMIT)

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Welcome back
            {session.user.name ? `, ${session.user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s what&apos;s happening with your job search.
          </p>
        </div>

        <Button render={<Link href="/jobs" />}>
          <Search data-icon="inline-start" />
          Browse jobs
        </Button>
      </div>

      {planUsage && <SeekerPlanBanner usage={planUsage} />}

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          icon={FileText}
          value={applications.length}
          label="Total applications"
        />
        <StatCard
          icon={Timer}
          value={inProgress}
          label="In progress"
        />
        <StatCard icon={BadgeCheck} value={offers} label="Offers" />
      </div>

      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Recent applications
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              The latest roles you&apos;ve applied to.
            </p>
          </div>
          {applications.length > RECENT_APPLICATION_LIMIT && (
            <Button
              variant="link"
              size="sm"
              render={<Link href="/dashboard/seeker/applications" />}
            >
              View all
              <ArrowRight data-icon="inline-end" />
            </Button>
          )}
        </div>

        <div className="mt-4">
          {errorMessage ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6">
              <h3 className="text-sm font-semibold">
                Couldn&apos;t load applications
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {errorMessage}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                render={<Link href="/dashboard/seeker" />}
              >
                Try again
              </Button>
            </div>
          ) : recentApplications.length > 0 ? (
            <div className="grid gap-3">
              {recentApplications.map((application) => (
                <SeekerApplicationCard
                  key={application.id}
                  application={application}
                />
              ))}
            </div>
          ) : (
            <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-[#FFA14A]/12 text-[#C86A12] dark:text-[#FFB15C]">
                <FileText className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-sm font-semibold">
                Your applications will appear here
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Find a role you love and apply. We&apos;ll keep its status up to
                date on this dashboard.
              </p>
              <Button className="mt-5" render={<Link href="/jobs" />}>
                <Search data-icon="inline-start" />
                Find jobs
              </Button>
            </div>
          )}
        </div>

        {recentApplications.length > 0 && (
          <div className="mt-4">
            <Button
              variant="outline"
              render={<Link href="/dashboard/seeker/applications" />}
            >
              <FileText data-icon="inline-start" />
              View all applications
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}
