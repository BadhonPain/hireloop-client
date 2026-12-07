import Link from "next/link"
import {
  ArrowUpRight,
  Banknote,
  CalendarClock,
  Clock,
  MapPin,
  Sparkles,
} from "lucide-react"

import { CompanyLogo } from "@/components/jobs/company-logo"
import { Badge } from "@/components/ui/badge"
import {
  formatJobDate,
  formatJobLocation,
  formatJobSalary,
  formatRelativeTime,
  truncateText,
} from "@/lib/job-format"
import { jobTypeLabels, type PublicJob } from "@/lib/jobs"
import { cn } from "@/lib/utils"

function isNewJob(createdAt: string) {
  const created = new Date(createdAt).getTime()

  if (Number.isNaN(created)) {
    return false
  }

  return Date.now() - created < 1000 * 60 * 60 * 72
}

export function JobCard({
  job,
  className,
}: {
  job: PublicJob
  className?: string
}) {
  const companyName = job.company?.name ?? job.companyName ?? "Company"
  const posted = formatRelativeTime(job.createdAt)
  const deadline = formatJobDate(job.deadline)
  const summary = truncateText(job.requirements || job.responsibilities)
  const isNew = isNewJob(job.createdAt)

  return (
    <Link
      href={`/jobs/${job.id}`}
      className={cn(
        "group relative flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-5 shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:border-[#FFA14A]/35 hover:bg-white/[0.055] focus-visible:border-[#FFA14A]/50 focus-visible:ring-3 focus-visible:ring-[#FFA14A]/20 focus-visible:outline-none",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <CompanyLogo name={companyName} logo={job.company?.logo} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-base leading-6 font-semibold tracking-tight text-white transition-colors group-hover:text-[#FFB15C]">
              {job.title}
            </h3>
            {isNew && (
              <Badge className="mt-0.5 shrink-0 border-[#FFA14A]/25 bg-[#FFA14A]/12 text-[10px] font-semibold tracking-wide text-[#FFB15C] uppercase">
                <Sparkles className="size-3" />
                New
              </Badge>
            )}
          </div>
          <p className="mt-1 truncate text-sm text-white/55">{companyName}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-white/55">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0 text-white/35" aria-hidden="true" />
          <span className="truncate">{formatJobLocation(job.location)}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5 shrink-0 text-white/35" aria-hidden="true" />
          {jobTypeLabels[job.type]}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Banknote
            className="size-3.5 shrink-0 text-white/35"
            aria-hidden="true"
          />
          {formatJobSalary(job.salary)}
        </span>
      </div>

      {summary && (
        <p className="mt-4 line-clamp-2 text-sm leading-6 text-white/45">
          {summary}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-white/40">
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock
            className="size-3.5 shrink-0 text-white/30"
            aria-hidden="true"
          />
          {job.isExpired
            ? "Applications closed"
            : deadline
              ? `Apply by ${deadline}`
              : posted
                ? `Posted ${posted}`
                : "Open role"}
        </span>

        <span className="inline-flex items-center gap-1 font-medium text-[#FFB15C]">
          View job
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}
