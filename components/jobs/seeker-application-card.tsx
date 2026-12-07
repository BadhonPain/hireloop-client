import Link from "next/link"
import {
  ArrowUpRight,
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
} from "lucide-react"

import { ApplicationStatusBadge } from "@/components/jobs/application-status-badge"
import { CompanyLogo } from "@/components/jobs/company-logo"
import { Button } from "@/components/ui/button"
import {
  formatJobDate,
  formatJobLocation,
  formatJobSalary,
} from "@/lib/job-format"
import {
  jobTypeLabels,
  type JobSeekerApplication,
} from "@/lib/jobs"

export function SeekerApplicationCard({
  application,
}: {
  application: JobSeekerApplication
}) {
  const job = application.job
  const companyName = job?.company?.name ?? application.companyName ?? "Company"
  const appliedAt = formatJobDate(application.createdAt)
  const location = job ? formatJobLocation(job.location, "") : ""
  const salary = job ? formatJobSalary(job.salary, "") : ""

  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <CompanyLogo
            name={companyName}
            logo={job?.company?.logo}
            size="sm"
            className="border-border bg-muted text-foreground"
          />
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold tracking-tight">
              {job ? (
                <Link
                  href={`/jobs/${application.jobId}`}
                  className="transition-colors hover:text-[#C86A12] dark:hover:text-[#FFB15C]"
                >
                  {application.jobTitle}
                </Link>
              ) : (
                application.jobTitle
              )}
            </h3>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {companyName}
            </p>
          </div>
        </div>

        <ApplicationStatusBadge status={application.status} />
      </div>

      {(job || appliedAt) && (
        <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          {job && (
            <span className="inline-flex items-center gap-1.5">
              <BriefcaseBusiness className="size-3.5" aria-hidden="true" />
              {jobTypeLabels[job.type]}
            </span>
          )}
          {location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden="true" />
              {location}
            </span>
          )}
          {salary && (
            <span className="inline-flex items-center gap-1.5">
              <Banknote className="size-3.5" aria-hidden="true" />
              {salary}
            </span>
          )}
          {appliedAt && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Applied {appliedAt}
            </span>
          )}
        </dl>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <p className="text-[11px] text-muted-foreground">
          {application.coverLetter
            ? "Cover letter submitted"
            : "No cover letter attached"}
        </p>

        {job ? (
          <Button
            variant="outline"
            size="sm"
            render={<Link href={`/jobs/${application.jobId}`} />}
          >
            View job
            <ArrowUpRight data-icon="inline-end" />
          </Button>
        ) : (
          <span className="text-[11px] text-muted-foreground">
            This role is no longer available
          </span>
        )}
      </div>
    </article>
  )
}
