import { headers } from "next/headers"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  Sparkles,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import { ApplicantPipeline } from "@/app/dashboard/recruiter/jobs/[jobId]/applicants/applicant-pipeline"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { HireloopApiError } from "@/lib/hireloop-api"
import { formatJobDate, formatRelativeTime } from "@/lib/job-format"
import { getJobApplicants, getRecruiterJob } from "@/lib/jobs-data"
import {
  jobStatusLabels,
  jobTypeLabels,
  type ApplicationStatus,
  type RecruiterApplicant,
} from "@/lib/jobs"
import { isUserRole } from "@/lib/roles"

export default async function JobApplicantsPage({
  params,
}: {
  params: Promise<{ jobId: string }>
}) {
  const { jobId } = await params
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in")
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "recruiter") {
    redirect(`/dashboard/${isUserRole(role) ? role : "seeker"}`)
  }

  const job = await getRecruiterJob(session.user.id, jobId)

  if (!job) {
    notFound()
  }

  let applicants: RecruiterApplicant[] = []
  let errorMessage: string | null = null

  try {
    const result = await getJobApplicants(session.user.id, job.id)
    applicants = result.applicants
  } catch (error) {
    errorMessage =
      error instanceof HireloopApiError
        ? error.message
        : "We couldn't load applicants right now. Please try again."
  }

  const location = job.location.remote
    ? "Remote"
    : [job.location.city, job.location.country].filter(Boolean).join(", ") ||
      "Location not set"
  const postedDate = formatJobDate(job.createdAt)
  const statusCounts: Record<ApplicationStatus, number> = {
    applied: 0,
    "under-review": 0,
    shortlisted: 0,
    rejected: 0,
    offered: 0,
  }

  for (const applicant of applicants) {
    statusCounts[applicant.status] += 1
  }

  const summaryCards: {
    label: string
    value: number
    detail: string
    icon: LucideIcon
    tone: string
  }[] = [
    {
      label: "Total applicants",
      value: applicants.length,
      detail: "Candidates for this role",
      icon: UsersRound,
      tone: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
    },
    {
      label: "New applications",
      value: statusCounts.applied,
      detail: "Ready for first review",
      icon: BriefcaseBusiness,
      tone: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
    },
    {
      label: "In review",
      value: statusCounts["under-review"],
      detail: "Currently being assessed",
      icon: Clock3,
      tone: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
    },
    {
      label: "Shortlisted",
      value: statusCounts.shortlisted,
      detail: "Promising candidates",
      icon: Sparkles,
      tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    },
  ]

  const applicantsWithDates = applicants.map((applicant) => ({
    ...applicant,
    appliedLabel: formatJobDate(applicant.createdAt),
    relativeLabel: formatRelativeTime(applicant.createdAt),
  }))

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <section className="relative isolate overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card via-card to-primary/[0.06] p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -top-20 right-0 -z-10 size-64 rounded-full bg-[#FFA14A]/10 blur-3xl" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 mb-4 text-muted-foreground"
              render={<Link href="/dashboard/recruiter/jobs" />}
            >
              <ArrowLeft data-icon="inline-start" />
              Manage jobs
            </Button>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Hiring workspace
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Candidate pipeline
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Review applicants and move promising candidates through the
              hiring process.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="h-7 border-primary/20 bg-primary/5 px-2.5 text-foreground"
              >
                {jobStatusLabels[job.status]}
              </Badge>
              <span className="max-w-full truncate text-sm font-medium">
                {job.title}
              </span>
              <span aria-hidden="true" className="text-muted-foreground/50">
                ·
              </span>
              <span className="text-sm text-muted-foreground">
                {job.category}
              </span>
              <span aria-hidden="true" className="text-muted-foreground/50">
                ·
              </span>
              <span className="text-sm text-muted-foreground">
                {jobTypeLabels[job.type]}
              </span>
              <span aria-hidden="true" className="text-muted-foreground/50">
                ·
              </span>
              <span className="text-sm text-muted-foreground">{location}</span>
              {postedDate && (
                <span className="text-sm text-muted-foreground">
                  · Posted {postedDate}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {errorMessage ? (
              <Badge variant="outline" className="h-9 px-3 text-xs">
                Applicants unavailable
              </Badge>
            ) : (
              <Badge variant="outline" className="h-9 gap-2 px-3 text-sm">
                <UsersRound
                  className="size-4 text-primary"
                  aria-hidden="true"
                />
                {applicants.length}{" "}
                {applicants.length === 1 ? "applicant" : "applicants"}
              </Badge>
            )}
            <Button
              variant="outline"
              render={<Link href={`/jobs/${job.id}`} />}
            >
              View posting
              <ArrowUpRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </section>

      {!errorMessage && (
        <section
          aria-label="Applicant overview"
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        >
          {summaryCards.map((card) => {
            const Icon = card.icon

            return (
              <article
                key={card.label}
                className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      {card.label}
                    </p>
                    <p className="mt-2 text-3xl font-semibold tracking-tight">
                      {card.value}
                    </p>
                  </div>
                  <span
                    className={`grid size-10 place-items-center rounded-xl ${card.tone}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {card.detail}
                </p>
              </article>
            )
          })}
        </section>
      )}

      {errorMessage ? (
        <section
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 sm:p-6"
        >
          <h2 className="text-sm font-semibold">Couldn&apos;t load applicants</h2>
          <p className="mt-1 text-sm text-muted-foreground">{errorMessage}</p>
          <Button
            variant="outline"
            className="mt-4"
            render={
              <Link href={`/dashboard/recruiter/jobs/${job.id}/applicants`} />
            }
          >
            Try again
          </Button>
        </section>
      ) : (
        <ApplicantPipeline
          jobId={job.id}
          initialApplicants={applicantsWithDates}
        />
      )}

      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <CheckCircle2 className="size-3.5 text-emerald-500" aria-hidden="true" />
        Keep candidate decisions organized in one place.
      </div>
    </div>
  )
}
