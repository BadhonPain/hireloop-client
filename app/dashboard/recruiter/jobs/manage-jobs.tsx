"use client"

import { useMemo, useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Briefcase,
  CircleSlash,
  Eye,
  FileText,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  SearchX,
  Trash,
  TriangleAlert,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  jobStatusLabels,
  jobTypeLabels,
  type JobStatus,
  type RecruiterJob,
  type RecruiterWorkspace,
} from "@/lib/jobs"
import { cn } from "@/lib/utils"

import { deleteJob, setJobStatus } from "./actions"

const statusStyles: Record<JobStatus, string> = {
  active:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  draft:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  closed: "border-border bg-muted text-muted-foreground dark:text-emerald-300",
}

const statusDotStyles: Record<JobStatus, string> = {
  active: "bg-emerald-500",
  draft: "bg-amber-500",
  closed: "bg-muted-foreground/60",
}

const filterLabels: Record<"all" | JobStatus, string> = {
  all: "All",
  active: "Active",
  draft: "Draft",
  closed: "Closed",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

function formatDate(value: string) {
  if (!value) {
    return "—"
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

function formatSalary(job: RecruiterJob) {
  if (!job.salary) {
    return null
  }

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: job.salary.currency,
    maximumFractionDigits: 0,
  })

  if (job.salary.min !== null && job.salary.max !== null) {
    return `${formatter.format(job.salary.min)} – ${formatter.format(job.salary.max)}`
  }

  if (job.salary.min !== null) {
    return `From ${formatter.format(job.salary.min)}`
  }

  if (job.salary.max !== null) {
    return `Up to ${formatter.format(job.salary.max)}`
  }

  return null
}

function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("h-6 gap-1.5", statusStyles[status])}
    >
      <span
        className={cn("size-1.5 rounded-full", statusDotStyles[status])}
        aria-hidden="true"
      />
      {jobStatusLabels[status]}
    </Badge>
  )
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
  children,
}: {
  icon: LucideIcon
  label: string
  value: string
  detail: string
  children?: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <span className="grid size-9 place-items-center rounded-xl bg-[#FFA14A]/12 text-[#C86A12] dark:text-[#FFB15C]">
          <Icon className="size-4" />
        </span>
      </div>
      {children}
    </div>
  )
}

export function ManageJobs({
  jobs,
  workspace,
}: {
  jobs: RecruiterJob[]
  workspace: RecruiterWorkspace
}) {
  const router = useRouter()
  const [filter, setFilter] = useState<"all" | JobStatus>("all")
  const [pending, setPending] = useState<{
    jobId: string
    action: "status" | "delete"
  } | null>(null)
  const [jobToDelete, setJobToDelete] = useState<RecruiterJob | null>(null)

  const allJobs = jobs

  const counts = useMemo(
    () => ({
      all: allJobs.length,
      active: allJobs.filter((job) => job.status === "active").length,
      draft: allJobs.filter((job) => job.status === "draft").length,
      closed: allJobs.filter((job) => job.status === "closed").length,
    }),
    [allJobs]
  )

  const filteredJobs = useMemo(
    () =>
      filter === "all"
        ? allJobs
        : allJobs.filter((job) => job.status === filter),
    [filter, allJobs]
  )

  const activeLimitReached =
    workspace.activeJobCount >= workspace.activeJobLimit
  const totalApplicants = allJobs.reduce(
    (total, job) => total + job.applicantsCount,
    0
  )
  const usagePercent = Math.min(
    100,
    Math.round((workspace.activeJobCount / workspace.activeJobLimit) * 100)
  )

  const pendingJobId = pending?.jobId ?? null

  async function handleStatusChange(job: RecruiterJob) {
    if (pending) {
      return
    }

    const nextStatus = job.status === "active" ? "closed" : "active"

    setPending({ jobId: job.id, action: "status" })

    try {
      const result = await setJobStatus(job.id, nextStatus)

      if (!result.ok) {
        toast.error("Couldn't update the job", {
          description: result.message,
        })
        return
      }

      toast.success(nextStatus === "active" ? "Job reopened" : "Job closed", {
        description: result.message,
      })
      router.refresh()
    } catch {
      toast.error("Couldn't update the job", {
        description: "Please check your connection and try again.",
      })
    } finally {
      setPending(null)
    }
  }

  async function handleDelete() {
    if (!jobToDelete || pending) {
      return
    }

    setPending({ jobId: jobToDelete.id, action: "delete" })

    try {
      const result = await deleteJob(jobToDelete.id)

      if (!result.ok) {
        toast.error("Couldn't delete the job", {
          description: result.message,
        })
        return
      }

      toast.success("Job deleted", { description: result.message })
      setJobToDelete(null)
      router.refresh()
    } catch {
      toast.error("Couldn't delete the job", {
        description: "Please check your connection and try again.",
      })
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Recruiter dashboard
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Manage jobs
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Track every role you&apos;ve posted, review applicants, and keep
            your pipeline moving.
          </p>
        </div>

        {activeLimitReached ? (
          <Button
            size="lg"
            className="h-10 bg-[#FFA14A] px-4 text-[#221407] hover:bg-[#ffb46e]"
            disabled
            title={`You've reached the ${workspace.planLabel} plan limit of ${workspace.activeJobLimit} active jobs.`}
          >
            <Plus />
            Post new job
          </Button>
        ) : (
          <Button
            size="lg"
            className="h-10 bg-[#FFA14A] px-4 text-[#221407] hover:bg-[#ffb46e]"
            render={<Link href="/dashboard/recruiter/jobs/new" />}
          >
            <Plus />
            Post new job
          </Button>
        )}
      </div>

      {activeLimitReached && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs leading-5 text-amber-700 dark:text-amber-300">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
          <span>
            You&apos;ve reached the {workspace.planLabel} plan limit of{" "}
            {workspace.activeJobLimit} active jobs. Close a role to free up a
            slot, or{" "}
            <Link
              href="/dashboard/recruiter/billing"
              className="font-medium underline underline-offset-4"
            >
              upgrade your plan
            </Link>{" "}
            to post more.
          </span>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={Briefcase}
          label="Active jobs"
          value={`${workspace.activeJobCount} / ${workspace.activeJobLimit}`}
          detail={`${workspace.planLabel} plan limit`}
        >
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                activeLimitReached ? "bg-destructive" : "bg-[#FFA14A]"
              )}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </SummaryCard>
        <SummaryCard
          icon={FileText}
          label="Drafts"
          value={String(counts.draft)}
          detail="Saved but not published yet"
        />
        <SummaryCard
          icon={UsersRound}
          label="Applicants"
          value={String(totalApplicants)}
          detail="Across all of your job posts"
        />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Your job posts
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {counts.all === 0
                ? "Published and draft roles will appear here."
                : `${counts.all} ${counts.all === 1 ? "post" : "posts"} in total`}
            </p>
          </div>

          {counts.all > 0 && (
            <div
              className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-border bg-background p-1"
              role="tablist"
              aria-label="Filter jobs by status"
            >
              {(["all", "active", "draft", "closed"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={filter === value}
                  onClick={() => setFilter(value)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    filter === value
                      ? "bg-foreground text-background shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {filterLabels[value]}
                  <span className="ml-1.5 text-[10px] text-muted-foreground">
                    {counts[value]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {counts.all === 0 ? (
          <div className="grid place-items-center px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-[#FFA14A]/12 text-[#C86A12] dark:text-[#FFB15C]">
              <Briefcase className="size-6" />
            </span>
            <h3 className="mt-4 text-sm font-semibold">No jobs posted yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Create your first job post to start collecting applicants. You can
              publish it right away or save it as a draft.
            </p>
            <Button
              className="mt-5 bg-[#FFA14A] text-[#221407] hover:bg-[#ffb46e]"
              render={<Link href="/dashboard/recruiter/jobs/new" />}
            >
              <Plus />
              Post your first job
            </Button>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="grid place-items-center px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
              <SearchX className="size-5" />
            </span>
            <h3 className="mt-4 text-sm font-semibold">
              No {filterLabels[filter]?.toLowerCase() || "any"} jobs
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different filter to see the rest of your job posts.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setFilter("all")}
            >
              Show all jobs
            </Button>
          </div>
        ) : (
          <>
            <Table className="min-w-[850px]">
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="w-[24%] px-5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Position
                  </TableHead>
                  <TableHead className="w-[10%] text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Type
                  </TableHead>
                  <TableHead className="w-[15%] text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Compensation
                  </TableHead>
                  <TableHead className="w-[10%] text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Applicants
                  </TableHead>
                  <TableHead className="w-[11%] text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Status
                  </TableHead>
                  <TableHead className="w-[11%] text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Deadline
                  </TableHead>
                  <TableHead className="w-[19%] px-5 text-right text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredJobs.map((job) => {
                  const isRowPending = pendingJobId === job.id
                  const nextStatus =
                    job.status === "active" ? "closed" : "active"

                  return (
                    <TableRow key={job.id} className="group">
                      <TableCell className="px-5 py-4">
                        <Link
                          href={`/dashboard/recruiter/jobs/${job.id}/edit`}
                          className="block truncate font-semibold tracking-tight transition-colors group-hover:text-[#C86A12] dark:group-hover:text-[#FFB15C]"
                        >
                          {job.title}
                        </Link>
                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          {job.companyName || "Company not set"}
                        </p>
                      </TableCell>
                      <TableCell className="py-4 text-sm text-muted-foreground">
                        {jobTypeLabels[job.type]}
                      </TableCell>
                      <TableCell className="py-4 text-sm text-muted-foreground">
                        {formatSalary(job) || "Not specified"}
                      </TableCell>
                      <TableCell className="py-4">
                        <Link
                          href={`/dashboard/recruiter/jobs/${job.id}/applicants`}
                          className="inline-flex items-center gap-2 rounded-md text-sm font-medium transition-colors hover:text-[#C86A12] dark:hover:text-[#FFB15C]"
                        >
                          <span className="grid size-7 place-items-center rounded-lg bg-muted text-muted-foreground">
                            <UsersRound className="size-3.5" />
                          </span>
                          {job.applicantsCount}
                        </Link>
                      </TableCell>
                      <TableCell className="py-4">
                        <StatusBadge status={job.status} />
                      </TableCell>
                      <TableCell className="py-4 text-xs text-muted-foreground">
                        {formatDate(job.deadline ?? "")}
                      </TableCell>
                      <TableCell className="px-5 py-4">
                        <div className="flex items-center justify-end gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            render={
                              <Link
                                href={`/dashboard/recruiter/jobs/${job.id}/edit`}
                                aria-label={`Edit ${job.title}`}
                                title="Edit job"
                              />
                            }
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            render={
                              <Link
                                href={`/dashboard/recruiter/jobs/${job.id}/applicants`}
                                aria-label={`View applicants for ${job.title}`}
                                title="View applicants"
                              />
                            }
                          >
                            <Eye />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleStatusChange(job)}
                            disabled={pending !== null}
                            title={
                              nextStatus === "active"
                                ? "Reopen job"
                                : "Close job"
                            }
                            aria-label={
                              nextStatus === "active"
                                ? `Reopen ${job.title}`
                                : `Close ${job.title}`
                            }
                          >
                            {isRowPending ? (
                              <Loader2 className="animate-spin" />
                            ) : nextStatus === "active" ? (
                              <RotateCcw />
                            ) : (
                              <CircleSlash />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setJobToDelete(job)}
                            disabled={pending !== null}
                            title="Delete job"
                            aria-label={`Delete ${job.title}`}
                            aria-haspopup="dialog"
                          >
                            <Trash />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between border-t border-border bg-muted/10 px-5 py-3 text-xs text-muted-foreground">
              <span>
                Showing {filteredJobs.length} of {counts.all} job posts
              </span>
              <span>
                {filter === "all"
                  ? "All statuses"
                  : `${filterLabels[filter]} jobs`}
              </span>
            </div>
          </>
        )}

        <ConfirmDialog
          open={jobToDelete !== null}
          onOpenChange={(open) => {
            if (!open && pending?.action !== "delete") {
              setJobToDelete(null)
            }
          }}
          title="Delete this job post?"
          description={
            jobToDelete
              ? `Are you sure you want to permanently delete "${jobToDelete.title}"? This will also remove its applicant history and cannot be undone.`
              : ""
          }
          confirmLabel="Delete job"
          pending={pending?.action === "delete"}
          tone="destructive"
          onConfirm={handleDelete}
        />
      </div>
    </div>
  )
}
