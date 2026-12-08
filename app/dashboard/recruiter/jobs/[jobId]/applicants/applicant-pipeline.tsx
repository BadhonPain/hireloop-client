"use client"

import { useMemo, useState } from "react"
import {
  ArrowDownWideNarrow,
  CalendarDays,
  FileText,
  Mail,
  Search,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react"
import { toast } from "sonner"

import { updateApplicantStatus } from "@/app/dashboard/recruiter/jobs/[jobId]/applicants/actions"
import { ApplicationStatusBadge } from "@/components/jobs/application-status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { UserAvatar } from "@/components/user-avatar"
import {
  applicationStatusLabels,
  isApplicationStatus,
  type ApplicationStatus,
  type RecruiterApplicant,
} from "@/lib/jobs"
import { cn } from "@/lib/utils"

type ApplicantWithDates = RecruiterApplicant & {
  appliedLabel: string | null
  relativeLabel: string | null
}

type StatusFilter = ApplicationStatus | "all"
type SortOrder = "newest" | "oldest" | "name"

function isSortOrder(value: string): value is SortOrder {
  return value === "newest" || value === "oldest" || value === "name"
}

const pipelineStatuses: ApplicationStatus[] = [
  "applied",
  "under-review",
  "shortlisted",
  "offered",
  "rejected",
]

const initialStatusCounts: Record<ApplicationStatus, number> = {
  applied: 0,
  "under-review": 0,
  shortlisted: 0,
  rejected: 0,
  offered: 0,
}

export function ApplicantPipeline({
  jobId,
  initialApplicants,
}: {
  jobId: string
  initialApplicants: ApplicantWithDates[]
}) {
  const [applicants, setApplicants] =
    useState<ApplicantWithDates[]>(initialApplicants)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest")
  const [pendingApplicantId, setPendingApplicantId] = useState<string | null>(
    null
  )

  const statusCounts = useMemo(() => {
    const counts = { ...initialStatusCounts }
    for (const applicant of applicants) {
      counts[applicant.status] += 1
    }
    return counts
  }, [applicants])

  const filteredApplicants = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    const filtered = applicants.filter((applicant) => {
      const matchesStatus =
        statusFilter === "all" || applicant.status === statusFilter
      const matchesSearch =
        !normalizedSearch ||
        applicant.name.toLowerCase().includes(normalizedSearch) ||
        applicant.email?.toLowerCase().includes(normalizedSearch)

      return matchesStatus && matchesSearch
    })

    return filtered.sort((first, second) => {
      if (sortOrder === "name") {
        return first.name.localeCompare(second.name)
      }

      const firstDate = first.createdAt ? Date.parse(first.createdAt) : 0
      const secondDate = second.createdAt ? Date.parse(second.createdAt) : 0
      const firstTime = Number.isNaN(firstDate) ? 0 : firstDate
      const secondTime = Number.isNaN(secondDate) ? 0 : secondDate

      return sortOrder === "newest"
        ? secondTime - firstTime
        : firstTime - secondTime
    })
  }, [applicants, search, sortOrder, statusFilter])

  async function handleStatusChange(
    applicant: ApplicantWithDates,
    status: ApplicationStatus
  ) {
    if (status === applicant.status || pendingApplicantId) {
      return
    }

    setPendingApplicantId(applicant.id)

    try {
      const result = await updateApplicantStatus(jobId, applicant.id, status)
      if (!result.ok) {
        toast.error(result.message)
        return
      }

      setApplicants((current) =>
        current.map((entry) =>
          entry.id === applicant.id ? { ...entry, status } : entry
        )
      )
      toast.success(result.message)
    } catch {
      toast.error("We couldn't update this application. Please try again.")
    } finally {
      setPendingApplicantId(null)
    }
  }

  function clearFilters() {
    setSearch("")
    setStatusFilter("all")
    setSortOrder("newest")
  }

  const hasFilters =
    search.trim().length > 0 ||
    statusFilter !== "all" ||
    sortOrder !== "newest"

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="border-b border-border p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Candidate pipeline
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight">
              Review applicants
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Search candidates, focus on a stage, and update application
              statuses as you review.
            </p>
          </div>

          <Badge variant="outline" className="h-7 w-fit gap-1.5 px-2.5">
            <UsersRound className="size-3.5" aria-hidden="true" />
            {applicants.length}{" "}
            {applicants.length === 1 ? "candidate" : "candidates"}
          </Badge>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px_auto]">
          <label className="relative block">
            <span className="sr-only">Search candidates</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email"
              className="h-10 pl-9"
            />
          </label>

          <label>
            <span className="sr-only">Sort candidates</span>
            <Select
              value={sortOrder}
              onChange={(event) => {
                if (isSortOrder(event.target.value)) {
                  setSortOrder(event.target.value)
                }
              }}
              aria-label="Sort candidates"
              className="h-10"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A–Z</option>
            </Select>
          </label>

          <Button
            type="button"
            variant="outline"
            className="h-10"
            onClick={clearFilters}
            disabled={!hasFilters}
          >
            <SlidersHorizontal aria-hidden="true" />
            Reset
          </Button>
        </div>

        <div
          role="group"
          className="mt-4 flex gap-2 overflow-x-auto pb-1"
          aria-label="Filter candidates by application status"
        >
          <Button
            type="button"
            size="sm"
            variant={statusFilter === "all" ? "secondary" : "outline"}
            aria-pressed={statusFilter === "all"}
            onClick={() => setStatusFilter("all")}
          >
            All <span className="text-muted-foreground">{applicants.length}</span>
          </Button>
          {pipelineStatuses.map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              variant={statusFilter === status ? "secondary" : "outline"}
              aria-pressed={statusFilter === status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "shrink-0",
                statusFilter === status && "border-primary/30"
              )}
            >
              {applicationStatusLabels[status]}
              <span className="text-muted-foreground">
                {statusCounts[status]}
              </span>
            </Button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-5 py-3 text-xs text-muted-foreground sm:px-6">
        <span>
          {filteredApplicants.length
            ? `Showing ${filteredApplicants.length} of ${applicants.length} candidates`
            : "No candidates match these filters"}
        </span>
        <span className="hidden items-center gap-1 sm:inline-flex">
          <ArrowDownWideNarrow className="size-3.5" aria-hidden="true" />
          {sortOrder === "name"
            ? "Alphabetical"
            : sortOrder === "newest"
              ? "Most recent"
              : "Earliest"}
        </span>
      </div>

      {filteredApplicants.length ? (
        <div className="grid gap-3 px-4 pb-5 sm:px-6 sm:pb-6">
          {filteredApplicants.map((applicant) => {
            const isPending = pendingApplicantId === applicant.id

            return (
              <article
                key={applicant.id}
                className="rounded-2xl border border-border bg-background p-4 transition-colors hover:border-primary/25 sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <UserAvatar
                      name={applicant.name}
                      email={applicant.email}
                      className="size-11 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold tracking-tight sm:text-base">
                        {applicant.name}
                      </h3>
                      {applicant.email ? (
                        <a
                          href={`mailto:${applicant.email}`}
                          className="mt-1 inline-flex max-w-full items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Mail
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{applicant.email}</span>
                        </a>
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">
                          No email on file
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        {applicant.appliedLabel && (
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Applied {applicant.appliedLabel}
                          </span>
                        )}
                        {applicant.relativeLabel && (
                          <span>{applicant.relativeLabel}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:w-48 sm:items-end">
                    <ApplicationStatusBadge status={applicant.status} />
                    <label className="w-full">
                      <span className="sr-only">
                        Update {applicant.name}&apos;s application status
                      </span>
                      <Select
                        value={applicant.status}
                        onChange={(event) => {
                          if (isApplicationStatus(event.target.value)) {
                            void handleStatusChange(
                              applicant,
                              event.target.value
                            )
                          }
                        }}
                        disabled={pendingApplicantId !== null}
                        aria-label={`Update ${applicant.name}'s application status`}
                        className="h-9 text-xs"
                      >
                        {pipelineStatuses.map((status) => (
                          <option key={status} value={status}>
                            {applicationStatusLabels[status]}
                          </option>
                        ))}
                      </Select>
                    </label>
                    {isPending && (
                      <span className="text-[11px] text-muted-foreground">
                        Saving status…
                      </span>
                    )}
                  </div>
                </div>

                {applicant.coverLetter ? (
                  <details className="group mt-4 rounded-xl border border-border bg-muted/30">
                    <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-xs font-medium text-foreground/80 [&::-webkit-details-marker]:hidden">
                      <FileText
                        className="size-3.5 text-muted-foreground"
                        aria-hidden="true"
                      />
                      Cover letter
                      <span className="ml-auto text-[11px] font-normal text-muted-foreground">
                        Read candidate note
                      </span>
                    </summary>
                    <p className="border-t border-border px-3 py-3 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                      {applicant.coverLetter}
                    </p>
                  </details>
                ) : (
                  <p className="mt-4 text-xs text-muted-foreground">
                    No cover letter included.
                  </p>
                )}
              </article>
            )
          })}
        </div>
      ) : applicants.length === 0 ? (
        <div className="grid place-items-center px-6 py-14 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <UsersRound className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-sm font-semibold">Your pipeline is ready</h3>
          <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
            Candidates who apply to this role will appear here. Share the
            listing to start building your shortlist.
          </p>
        </div>
      ) : (
        <div className="grid place-items-center px-6 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-xl bg-muted text-muted-foreground">
            <Search className="size-5" aria-hidden="true" />
          </span>
          <h3 className="mt-3 text-sm font-semibold">No matching candidates</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Try a different name, email, or application stage.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        </div>
      )}
    </section>
  )
}
