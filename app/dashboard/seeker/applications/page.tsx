import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"
import { BriefcaseBusiness, FileText, Search } from "lucide-react"

import { SeekerApplicationCard } from "@/components/jobs/seeker-application-card"
import { SeekerPlanBanner } from "@/components/jobs/seeker-plan-banner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { HireloopApiError } from "@/lib/hireloop-api"
import { getSeekerApplications } from "@/lib/jobs-data"
import type { JobSeekerApplication, SeekerPlanUsage } from "@/lib/jobs"
import { isUserRole } from "@/lib/roles"

export const metadata: Metadata = {
  title: "My applications · Hireloop",
  description: "Track every role you've applied to on Hireloop.",
}

export default async function SeekerApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in?next=/dashboard/seeker/applications")
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "seeker") {
    redirect(`/dashboard/${isUserRole(role) ? role : "seeker"}`)
  }

  const params = await searchParams
  const jobId = Array.isArray(params.jobId) ? params.jobId[0] : params.jobId

  let applications: JobSeekerApplication[] = []
  let planUsage: SeekerPlanUsage | null = null
  let errorMessage: string | null = null

  try {
    const result = await getSeekerApplications(
      session.user.id,
      jobId || undefined
    )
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

  const offers = applications.filter(
    (application) => application.status === "offered"
  ).length
  const inProgress = applications.filter((application) =>
    ["applied", "under-review", "shortlisted"].includes(application.status)
  ).length

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Job seeker
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            My applications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every role you&apos;ve applied to, with its latest status.
          </p>
        </div>

        <Button render={<Link href="/jobs" />}>
          <Search data-icon="inline-start" />
          Browse jobs
        </Button>
      </div>

      {planUsage && <SeekerPlanBanner usage={planUsage} />}

      {jobId && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            Showing applications for a single role.
          </span>
          <Button
            variant="link"
            size="sm"
            render={<Link href="/dashboard/seeker/applications" />}
          >
            View all applications
          </Button>
        </div>
      )}

      {!errorMessage && applications.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          <Badge variant="outline" className="h-6">
            {applications.length}{" "}
            {applications.length === 1 ? "application" : "applications"}
          </Badge>
          <Badge variant="outline" className="h-6">
            {inProgress} in progress
          </Badge>
          {offers > 0 && (
            <Badge variant="outline" className="h-6">
              {offers} {offers === 1 ? "offer" : "offers"}
            </Badge>
          )}
        </div>
      )}

      <div className="mt-6">
        {errorMessage ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6">
            <h2 className="text-sm font-semibold">Couldn&apos;t load applications</h2>
            <p className="mt-1 text-sm text-muted-foreground">{errorMessage}</p>
            <Button
              variant="outline"
              className="mt-4"
              render={<Link href="/dashboard/seeker/applications" />}
            >
              Try again
            </Button>
          </div>
        ) : applications.length > 0 ? (
          <div className="grid gap-3">
            {applications.map((application) => (
              <SeekerApplicationCard
                key={application.id}
                application={application}
              />
            ))}
          </div>
        ) : (
          <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-[#FFA14A]/12 text-[#C86A12] dark:text-[#FFB15C]">
              {jobId ? (
                <BriefcaseBusiness className="size-6" />
              ) : (
                <FileText className="size-6" />
              )}
            </span>
            <h2 className="mt-4 text-sm font-semibold">
              {jobId
                ? "You haven't applied to this role"
                : "No applications yet"}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {jobId
                ? "Head back to the job page to apply, or view your other applications."
                : "When you apply to a role, it will show up here so you can track its status."}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {jobId && (
                <Button
                  variant="outline"
                  render={<Link href={`/jobs/${jobId}`} />}
                >
                  View job
                </Button>
              )}
              <Button render={<Link href="/jobs" />}>
                <Search data-icon="inline-start" />
                Find jobs
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
