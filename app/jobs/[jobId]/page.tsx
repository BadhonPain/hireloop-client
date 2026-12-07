import type { Metadata } from "next"
import { headers } from "next/headers"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  Banknote,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  Clock,
  Globe2,
  MapPin,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import { CompanyLogo } from "@/components/jobs/company-logo"
import { JobApplyButton } from "@/components/jobs/job-apply-button"
import { JobCard } from "@/components/jobs/job-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { HireloopApiError } from "@/lib/hireloop-api"
import {
  formatJobDate,
  formatJobLocation,
  formatJobSalary,
  formatRelativeTime,
} from "@/lib/job-format"
import {
  jobTypeLabels,
  type JobApplicationSummary,
  type PublicJob,
} from "@/lib/jobs"
import { getJobApplication, getPublicJob } from "@/lib/jobs-data"
import { isUserRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Job details · Hireloop",
  description:
    "Read the full role description, requirements, benefits, and company details before you apply on Hireloop.",
}

function DetailSection({
  title,
  content,
}: {
  title: string
  content: string | null
}) {
  if (!content) {
    return null
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
      <h2 className="text-base font-semibold tracking-tight text-white">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-7 whitespace-pre-line text-white/60">
        {content}
      </p>
    </section>
  )
}

function OverviewRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-white/5 text-white/45">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] tracking-wide text-white/35 uppercase">
          {label}
        </p>
        <p className="mt-0.5 text-sm leading-5 text-white/75">{value}</p>
      </div>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-[#05050b] px-4 py-20 text-white">
      <div className="mx-auto max-w-xl rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center">
        <h1 className="text-lg font-semibold">Couldn&apos;t load this job</h1>
        <p className="mt-2 text-sm leading-6 text-white/55">{message}</p>
        <Button
          className="mt-5 bg-[#FFA14A] text-[#221407] hover:bg-[#ffb46e]"
          render={<Link href="/jobs" />}
        >
          Back to browse jobs
        </Button>
      </div>
    </main>
  )
}

function CompanyCard({ job }: { job: PublicJob }) {
  const company = job.company
  const name = company?.name ?? job.companyName ?? "Company"

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
      <div className="flex items-center gap-3">
        <CompanyLogo name={name} logo={company?.logo} />
        <div className="min-w-0">
          <p className="text-[11px] tracking-wide text-white/35 uppercase">
            Company
          </p>
          <h2 className="truncate text-base font-semibold text-white">{name}</h2>
          {company?.industry && (
            <p className="mt-0.5 text-xs text-white/45">{company.industry}</p>
          )}
        </div>
      </div>

      <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
        {company?.location && (
          <div className="flex items-start gap-2 text-white/55">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-white/30" />
            <span>{company.location}</span>
          </div>
        )}
        {company?.employeeCount && (
          <div className="flex items-start gap-2 text-white/55">
            <UsersRound className="mt-0.5 size-3.5 shrink-0 text-white/30" />
            <span>{company.employeeCount} employees</span>
          </div>
        )}
        {company?.website && (
          <div className="flex items-start gap-2 text-white/55">
            <Globe2 className="mt-0.5 size-3.5 shrink-0 text-white/30" />
            <a
              href={company.website}
              target="_blank"
              rel="noreferrer noopener"
              className="truncate transition-colors hover:text-[#FFB15C]"
            >
              {company.website.replace(/^https?:\/\//, "")}
            </a>
          </div>
        )}
      </dl>

      {company?.description && (
        <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-6 text-white/45">
          {company.description}
        </p>
      )}
    </section>
  )
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ jobId: string }>
}) {
  const { jobId } = await params

  let result: Awaited<ReturnType<typeof getPublicJob>>

  try {
    result = await getPublicJob(jobId)
  } catch (error) {
    return (
      <ErrorState
        message={
          error instanceof HireloopApiError
            ? error.message
            : "We couldn't load this job right now. Please try again."
        }
      />
    )
  }

  if (!result) {
    notFound()
  }

  const { job, similarJobs } = result
  const session = await auth.api.getSession({ headers: await headers() })
  let application: JobApplicationSummary | null = null

  if (
    session?.user &&
    isUserRole(session.user.role) &&
    session.user.role === "seeker"
  ) {
    try {
      application = await getJobApplication(session.user.id, job.id)
    } catch {
      application = null
    }
  }

  const companyName = job.company?.name ?? job.companyName ?? "Company"
  const posted = formatRelativeTime(job.createdAt)
  const deadline = formatJobDate(job.deadline)
  const location = formatJobLocation(job.location)
  const salary = formatJobSalary(job.salary)

  return (
    <main className="min-h-screen bg-[#05050b] text-white">
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute -top-40 right-0 -z-10 size-[30rem] rounded-full bg-[#5C52FD]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-1/4 -z-10 size-[24rem] rounded-full bg-[#FF8000]/10 blur-3xl" />

        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm text-white/45 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to browse jobs
          </Link>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <CompanyLogo
                name={companyName}
                logo={job.company?.logo}
                size="lg"
                className="hidden sm:flex"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="border-[#FFA14A]/25 bg-[#FFA14A]/10 text-[#FFB15C]"
                  >
                    {jobTypeLabels[job.type]}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="border-white/15 bg-white/5 text-white/65"
                  >
                    {job.category}
                  </Badge>
                  {job.isExpired && (
                    <Badge
                      variant="outline"
                      className="border-red-400/25 bg-red-400/10 text-red-300"
                    >
                      Applications closed
                    </Badge>
                  )}
                </div>

                <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
                  {job.title}
                </h1>

                <p className="mt-2 text-sm text-white/55">
                  {companyName}
                  <span className="mx-2 text-white/20">·</span>
                  {location}
                  {posted && (
                    <>
                      <span className="mx-2 text-white/20">·</span>
                      Posted {posted}
                    </>
                  )}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/55">
                  <span className="inline-flex items-center gap-1.5">
                    <Banknote
                      className="size-4 text-white/30"
                      aria-hidden="true"
                    />
                    {salary}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-4 text-white/30" aria-hidden="true" />
                    {jobTypeLabels[job.type]}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock
                      className="size-4 text-white/30"
                      aria-hidden="true"
                    />
                    {deadline ? `Apply by ${deadline}` : "Open until filled"}
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0 lg:w-56">
              <JobApplyButton
                jobId={job.id}
                jobTitle={job.title}
                isExpired={job.isExpired}
                initialApplication={application}
              />
              <p className="mt-2 text-center text-[11px] leading-4 text-white/30 lg:text-left">
                Your profile and resume are shared with the hiring team.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <DetailSection title="About the role" content={job.responsibilities} />
            <DetailSection
              title="What we're looking for"
              content={job.requirements}
            />
            <DetailSection title="Benefits" content={job.benefits} />
          </div>

          <aside className="space-y-4 self-start lg:sticky lg:top-24">
            <CompanyCard job={job} />

            <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
              <h2 className="text-sm font-semibold text-white">Job overview</h2>
              <div className="mt-4 space-y-4">
                <OverviewRow
                  icon={BriefcaseBusiness}
                  label="Job type"
                  value={jobTypeLabels[job.type]}
                />
                <OverviewRow
                  icon={Building2}
                  label="Category"
                  value={job.category}
                />
                <OverviewRow
                  icon={MapPin}
                  label="Location"
                  value={location}
                />
                <OverviewRow
                  icon={Banknote}
                  label="Salary"
                  value={salary}
                />
                <OverviewRow
                  icon={UsersRound}
                  label="Applicants"
                  value={`${job.applicantsCount.toLocaleString()} ${
                    job.applicantsCount === 1 ? "applicant" : "applicants"
                  }`}
                />
                <OverviewRow
                  icon={CalendarClock}
                  label="Deadline"
                  value={deadline ?? "Open until filled"}
                />
              </div>
            </section>
          </aside>
        </div>

        {similarJobs.length > 0 && (
          <section className="mt-14 border-t border-white/10 pt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-white/35 uppercase">
                  Keep exploring
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                  Similar roles you might like
                </h2>
              </div>
              <Link
                href={`/jobs?category=${encodeURIComponent(job.category)}`}
                className="text-sm font-medium text-[#FFB15C] transition-colors hover:text-[#ffc78a]"
              >
                View all {job.category} jobs
              </Link>
            </div>

            <div
              className={cn(
                "mt-6 grid gap-4",
                similarJobs.length === 1
                  ? "sm:grid-cols-1"
                  : "sm:grid-cols-2 lg:grid-cols-3"
              )}
            >
              {similarJobs.map((similarJob) => (
                <JobCard key={similarJob.id} job={similarJob} />
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  )
}
