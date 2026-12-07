import { headers } from "next/headers"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  Mail,
  UsersRound,
} from "lucide-react"

import { ApplicationStatusBadge } from "@/components/jobs/application-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/user-avatar"
import { auth } from "@/lib/auth"
import { HireloopApiError } from "@/lib/hireloop-api"
import { formatJobDate } from "@/lib/job-format"
import { getJobApplicants, getRecruiterJob } from "@/lib/jobs-data"
import {
  jobStatusLabels,
  jobTypeLabels,
  type ApplicationStatus,
  type RecruiterApplicant,
} from "@/lib/jobs"
import { isUserRole } from "@/lib/roles"

const statusOrder: ApplicationStatus[] = [
  "applied",
  "under-review",
  "shortlisted",
  "offered",
  "rejected",
]

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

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

  const statusCounts = statusOrder
    .map((status) => ({
      status,
      count: applicants.filter((applicant) => applicant.status === status)
        .length,
    }))
    .filter((entry) => entry.count > 0)

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex items-start gap-3">
        <Button
          variant="outline"
          size="icon"
          render={
            <Link
              href="/dashboard/recruiter/jobs"
              aria-label="Back to manage jobs"
            />
          }
        >
          <ArrowLeft />
        </Button>
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Applicants
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {job.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline" className="h-6">
              {jobStatusLabels[job.status]}
            </Badge>
            <span>{job.category}</span>
            <span aria-hidden="true">·</span>
            <span>{jobTypeLabels[job.type]}</span>
            <span aria-hidden="true">·</span>
            <span>{location}</span>
            {job.createdAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Posted {dateFormatter.format(new Date(job.createdAt))}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-sm font-semibold">Applicant pipeline</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Review everyone who applied to this role.
            </p>
          </div>
          <Badge variant="outline" className="h-6 w-fit gap-1.5">
            <UsersRound className="size-3" />
            {applicants.length}{" "}
            {applicants.length === 1 ? "applicant" : "applicants"}
          </Badge>
        </div>

        {errorMessage ? (
          <div className="p-6">
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4">
              <h3 className="text-sm font-semibold">
                Couldn&apos;t load applicants
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {errorMessage}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                render={
                  <Link
                    href={`/dashboard/recruiter/jobs/${job.id}/applicants`}
                  />
                }
              >
                Try again
              </Button>
            </div>
          </div>
        ) : applicants.length === 0 ? (
          <div className="grid place-items-center px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-[#FFA14A]/12 text-[#C86A12] dark:text-[#FFB15C]">
              <Briefcase className="size-6" />
            </span>
            <h3 className="mt-4 text-sm font-semibold">No applicants yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Applications will appear here as soon as candidates apply. Share
              the role to get more eyes on it.
            </p>
            <Button
              variant="outline"
              className="mt-5"
              render={
                <Link href={`/dashboard/recruiter/jobs/${job.id}/edit`} />
              }
            >
              Edit job post
            </Button>
          </div>
        ) : (
          <div className="p-4 sm:p-5">
            {statusCounts.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {statusCounts.map((entry) => (
                  <ApplicationStatusBadge
                    key={entry.status}
                    status={entry.status}
                    className="gap-1.5"
                  />
                ))}
              </div>
            )}

            <div className="grid gap-3">
              {applicants.map((applicant) => {
                const appliedAt = formatJobDate(applicant.createdAt)

                return (
                  <article
                    key={applicant.id}
                    className="rounded-2xl border border-border bg-background p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <UserAvatar
                          name={applicant.name}
                          email={applicant.email}
                          className="size-10"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold tracking-tight">
                            {applicant.name}
                          </h3>
                          {applicant.email ? (
                            <a
                              href={`mailto:${applicant.email}`}
                              className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                            >
                              <Mail className="size-3" aria-hidden="true" />
                              <span className="truncate">
                                {applicant.email}
                              </span>
                            </a>
                          ) : (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              No email on file
                            </p>
                          )}
                          {appliedAt && (
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              <CalendarDays
                                className="size-3"
                                aria-hidden="true"
                              />
                              Applied {appliedAt}
                            </p>
                          )}
                        </div>
                      </div>

                      <ApplicationStatusBadge status={applicant.status} />
                    </div>

                    {applicant.coverLetter ? (
                      <details className="mt-4 rounded-xl border border-border bg-muted/30 px-4 py-3">
                        <summary className="cursor-pointer text-xs font-medium text-muted-foreground select-none">
                          Cover letter
                        </summary>
                        <p className="mt-2 text-sm leading-6 whitespace-pre-line text-foreground/80">
                          {applicant.coverLetter}
                        </p>
                      </details>
                    ) : (
                      <p className="mt-4 text-xs text-muted-foreground">
                        No cover letter attached.
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
