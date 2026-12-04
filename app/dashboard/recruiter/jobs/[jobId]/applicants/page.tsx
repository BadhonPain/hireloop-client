import { headers } from "next/headers"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, Briefcase, UsersRound } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { getRecruiterJob } from "@/lib/jobs-data"
import { jobStatusLabels, jobTypeLabels } from "@/lib/jobs"
import { isUserRole } from "@/lib/roles"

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

  const location = job.location.remote
    ? "Remote"
    : [job.location.city, job.location.country].filter(Boolean).join(", ") ||
    "Location not set"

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
        <div className="flex flex-col gap-1 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-sm font-semibold">Applicant pipeline</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Review everyone who applied to this role.
            </p>
          </div>
          <Badge variant="outline" className="h-6 w-fit gap-1.5">
            <UsersRound className="size-3" />
            {job.applicantsCount}{" "}
            {job.applicantsCount === 1 ? "applicant" : "applicants"}
          </Badge>
        </div>

        {job.applicantsCount === 0 ? (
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
          <div className="px-6 py-10 text-center">
            <h3 className="text-sm font-semibold">
              {job.applicantsCount}{" "}
              {job.applicantsCount === 1 ? "applicant is" : "applicants are"}{" "}
              waiting for review
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Candidate details and status updates will appear here once
              applicant tracking is connected.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
