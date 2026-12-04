"use client"

import { useActionState, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  DollarSign,
  FileText,
  Globe2,
  Loader2,
  MapPin,
  Save,
  Send,
  Sparkles,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  CURRENCIES,
  initialJobFormState,
  JOB_CATEGORIES,
  JOB_TYPE_OPTIONS,
  type JobFormState,
  type RecruiterCompany,
  type RecruiterJob,
  type RecruiterWorkspace,
} from "@/lib/jobs"
import { cn } from "@/lib/utils"

import { createJob, updateJob } from "./actions"

const fieldClassName = "h-10"

function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  className,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  hint?: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
        <Label htmlFor={htmlFor} className="text-xs font-medium">
          {label}
          {required && (
            <span
              className="text-[#C86A12] dark:text-[#FFB15C]"
              aria-hidden="true"
            >
              *
            </span>
          )}
        </Label>
        {hint && (
          <span className="text-[11px] text-muted-foreground">{hint}</span>
        )}
      </div>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function SectionCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#FFA14A]/15 text-[#C86A12] dark:text-[#FFB15C]">
          <Icon className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

const companyStatusStyles: Record<RecruiterCompany["status"], string> = {
  approved:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  pending:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  rejected: "border-destructive/25 bg-destructive/10 text-destructive",
  unknown: "border-border bg-muted text-muted-foreground",
}

const companyStatusLabels: Record<RecruiterCompany["status"], string> = {
  approved: "Approved",
  pending: "Pending review",
  rejected: "Rejected",
  unknown: "Not verified",
}

function CompanyStatusBadge({
  status,
}: {
  status: RecruiterCompany["status"]
}) {
  return (
    <Badge variant="outline" className={cn("h-5", companyStatusStyles[status])}>
      {companyStatusLabels[status]}
    </Badge>
  )
}

export function PostJobForm({
  workspace,
  job,
}: {
  workspace: RecruiterWorkspace
  job?: RecruiterJob
}) {
  const router = useRouter()
  const isEditing = Boolean(job)
  const action = useMemo(
    () => (job ? updateJob.bind(null, job.id) : createJob),
    [job]
  )
  const [state, formAction, pending] = useActionState(
    action,
    initialJobFormState
  )
  const [isRemote, setIsRemote] = useState(job?.location.remote ?? false)
  const [intent, setIntent] = useState<"active" | "draft" | null>(null)
  const handledState = useRef<JobFormState | null>(null)

  useEffect(() => {
    if (state.status === "idle" || handledState.current === state) {
      return
    }

    handledState.current = state

    if (state.status === "success") {
      toast.success(
        state.jobStatus === "draft"
          ? "Draft saved"
          : isEditing
            ? "Job updated"
            : "Job published",
        {
          description: state.message,
        }
      )

      router.push("/dashboard/recruiter/jobs")
      router.refresh()
      return
    }

    if (state.status === "error" && state.message && !state.fieldErrors) {
      toast.error("Couldn't save the job", {
        description: state.message,
      })
    }
  }, [isEditing, router, state])

  function fieldError(name: string) {
    return state.fieldErrors?.[name]?.[0]
  }

  const company = workspace.company
  const activeLimitReached =
    workspace.activeJobCount >= workspace.activeJobLimit
  const companyNeedsApproval = company != null && company.status !== "approved"
  const isAlreadyActive = job?.status === "active"
  const publishBlocked =
    !isAlreadyActive && (activeLimitReached || companyNeedsApproval)
  const usagePercent = Math.min(
    100,
    Math.round((workspace.activeJobCount / workspace.activeJobLimit) * 100)
  )

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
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
              Recruiter dashboard
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              {isEditing ? "Edit job" : "Post a new job"}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {isEditing
                ? "Update the details below, then save your changes or move the role back to drafts."
                : "Attract the right candidates with a clear, complete job post. You can publish it now or save it as a draft."}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="h-7 gap-1.5 px-3">
          <Briefcase className="size-3.5" />
          {workspace.planLabel} plan
        </Badge>
      </div>

      <form
        action={formAction}
        className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="grid gap-6">
          <SectionCard
            icon={Briefcase}
            title="Job basics"
            description="The essentials candidates see first."
          >
            <div className="grid gap-4">
              <Field
                label="Job title"
                htmlFor="title"
                required
                error={fieldError("title")}
              >
                <Input
                  id="title"
                  name="title"
                  defaultValue={job?.title}
                  placeholder="e.g. Senior Frontend Engineer"
                  className={fieldClassName}
                  required
                  minLength={3}
                  maxLength={120}
                  aria-invalid={Boolean(fieldError("title"))}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Category"
                  htmlFor="category"
                  required
                  error={fieldError("category")}
                >
                  <Select
                    id="category"
                    name="category"
                    className={fieldClassName}
                    required
                    defaultValue={job?.category ?? ""}
                    aria-invalid={Boolean(fieldError("category"))}
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {JOB_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field
                  label="Job type"
                  htmlFor="type"
                  required
                  error={fieldError("type")}
                >
                  <Select
                    id="type"
                    name="type"
                    className={fieldClassName}
                    required
                    defaultValue={job?.type ?? ""}
                    aria-invalid={Boolean(fieldError("type"))}
                  >
                    <option value="" disabled>
                      Select a job type
                    </option>
                    {JOB_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={MapPin}
            title="Location"
            description="Where will this role be based?"
          >
            <label
              htmlFor="isRemote"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-muted/30 p-4 transition-colors hover:bg-muted/50"
            >
              <Checkbox
                id="isRemote"
                name="isRemote"
                checked={isRemote}
                onCheckedChange={(checked) => setIsRemote(checked)}
                className="mt-0.5"
              />
              <span className="grid gap-0.5">
                <span className="flex items-center gap-1.5 text-sm font-medium">
                  <Globe2 className="size-3.5 text-muted-foreground" />
                  This is a remote role
                </span>
                <span className="text-xs leading-5 text-muted-foreground">
                  Candidates can work from anywhere. City and country become
                  optional.
                </span>
              </span>
            </label>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="City"
                htmlFor="city"
                hint={isRemote ? "Optional" : undefined}
                error={isRemote ? undefined : fieldError("city")}
              >
                <Input
                  id="city"
                  name="city"
                  defaultValue={job?.location.city}
                  placeholder="e.g. Berlin"
                  className={fieldClassName}
                  disabled={isRemote}
                  aria-invalid={!isRemote && Boolean(fieldError("city"))}
                />
              </Field>
              <Field
                label="Country"
                htmlFor="country"
                hint={isRemote ? "Optional" : undefined}
                error={isRemote ? undefined : fieldError("country")}
              >
                <Input
                  id="country"
                  name="country"
                  defaultValue={job?.location.country}
                  placeholder="e.g. Germany"
                  className={fieldClassName}
                  disabled={isRemote}
                  aria-invalid={!isRemote && Boolean(fieldError("country"))}
                />
              </Field>
            </div>
          </SectionCard>

          <SectionCard
            icon={DollarSign}
            title="Compensation"
            description="Optional, but roles with salary ranges get more qualified applicants."
          >
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_8rem]">
              <Field
                label="Minimum"
                htmlFor="salaryMin"
                error={fieldError("salaryMin")}
              >
                <Input
                  id="salaryMin"
                  name="salaryMin"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  defaultValue={job?.salary?.min ?? ""}
                  placeholder="60000"
                  className={fieldClassName}
                  aria-invalid={Boolean(fieldError("salaryMin"))}
                />
              </Field>
              <Field
                label="Maximum"
                htmlFor="salaryMax"
                error={fieldError("salaryMax")}
              >
                <Input
                  id="salaryMax"
                  name="salaryMax"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  defaultValue={job?.salary?.max ?? ""}
                  placeholder="90000"
                  className={fieldClassName}
                  aria-invalid={Boolean(fieldError("salaryMax"))}
                />
              </Field>
              <Field
                label="Currency"
                htmlFor="currency"
                error={fieldError("currency")}
              >
                <Select
                  id="currency"
                  name="currency"
                  className={fieldClassName}
                  defaultValue={job?.salary?.currency ?? "USD"}
                  aria-invalid={Boolean(fieldError("currency"))}
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </SectionCard>

          <SectionCard
            icon={CalendarClock}
            title="Application deadline"
            description="Applications close automatically after this date."
          >
            <div className="max-w-xs">
              <Field
                label="Deadline"
                htmlFor="deadline"
                required
                error={fieldError("deadline")}
              >
                <Input
                  id="deadline"
                  name="deadline"
                  type="date"
                  className={fieldClassName}
                  defaultValue={job?.deadline?.slice(0, 10)}
                  required
                  aria-invalid={Boolean(fieldError("deadline"))}
                />
              </Field>
            </div>
          </SectionCard>

          <SectionCard
            icon={FileText}
            title="Job description"
            description="Help candidates understand the role and what success looks like."
          >
            <div className="grid gap-4">
              <Field
                label="Responsibilities"
                htmlFor="responsibilities"
                required
                hint="One per line works best"
                error={fieldError("responsibilities")}
              >
                <Textarea
                  id="responsibilities"
                  name="responsibilities"
                  className="min-h-36"
                  defaultValue={job?.responsibilities}
                  placeholder={
                    "- Build and ship user-facing features\n- Collaborate with design and product\n- Improve performance and accessibility"
                  }
                  required
                  minLength={20}
                  maxLength={5000}
                  aria-invalid={Boolean(fieldError("responsibilities"))}
                />
              </Field>

              <Field
                label="Requirements"
                htmlFor="requirements"
                required
                hint="Skills, experience, and qualifications"
                error={fieldError("requirements")}
              >
                <Textarea
                  id="requirements"
                  name="requirements"
                  className="min-h-36"
                  defaultValue={job?.requirements}
                  placeholder={
                    "- 3+ years of experience with React and TypeScript\n- Strong eye for detail and usability\n- Clear written communication"
                  }
                  required
                  minLength={20}
                  maxLength={5000}
                  aria-invalid={Boolean(fieldError("requirements"))}
                />
              </Field>

              <Field
                label="Benefits"
                htmlFor="benefits"
                hint="Optional"
                error={fieldError("benefits")}
              >
                <Textarea
                  id="benefits"
                  name="benefits"
                  className="min-h-28"
                  defaultValue={job?.benefits ?? ""}
                  placeholder={
                    "- Health insurance\n- Remote stipend\n- Learning budget"
                  }
                  maxLength={3000}
                  aria-invalid={Boolean(fieldError("benefits"))}
                />
              </Field>
            </div>
          </SectionCard>
        </div>

        <aside className="grid content-start gap-6 xl:sticky xl:top-6 xl:self-start">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Plan usage
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {workspace.planLabel} plan
                </p>
              </div>
              <Badge variant="outline" className="h-6">
                {workspace.activeJobCount} / {workspace.activeJobLimit}
              </Badge>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  activeLimitReached ? "bg-destructive" : "bg-[#FFA14A]"
                )}
                style={{ width: `${usagePercent}%` }}
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              {activeLimitReached
                ? "You've reached your active job limit. Drafts are still unlimited."
                : `${workspace.activeJobLimit - workspace.activeJobCount} active job ${
                    workspace.activeJobLimit - workspace.activeJobCount === 1
                      ? "slot"
                      : "slots"
                  } left on your plan.`}
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
              <span>All job posts</span>
              <span className="font-medium text-foreground">
                {workspace.totalJobCount}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
                <Building2 className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Company
                </p>
                <p className="truncate text-sm font-semibold">
                  {company ? company.name : "Not registered yet"}
                </p>
              </div>
            </div>

            {company ? (
              <>
                {(company.industry || company.location) && (
                  <div className="mt-4 grid gap-1 text-xs text-muted-foreground">
                    {company.industry && <span>{company.industry}</span>}
                    {company.location && <span>{company.location}</span>}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">Status</span>
                  <CompanyStatusBadge status={company.status} />
                </div>

                {companyNeedsApproval && (
                  <p className="mt-3 flex gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs leading-5 text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    <span>
                      Drafts are allowed while your company is{" "}
                      {company.status === "pending"
                        ? "awaiting approval"
                        : "not approved"}
                      . Publishing unlocks after approval.
                    </span>
                  </p>
                )}
              </>
            ) : (
              <div className="mt-4 grid gap-3">
                <p className="text-xs leading-5 text-muted-foreground">
                  Company profiles aren&apos;t set up yet. Add the company name
                  below and this role will be linked once profiles are
                  available.
                </p>
                <Field
                  label="Company name"
                  htmlFor="companyName"
                  required
                  error={fieldError("companyName")}
                >
                  <Input
                    id="companyName"
                    name="companyName"
                    defaultValue={job?.companyName ?? ""}
                    placeholder="e.g. Acme Inc."
                    className={fieldClassName}
                    required
                    maxLength={120}
                    aria-invalid={Boolean(fieldError("companyName"))}
                  />
                </Field>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-gradient-to-br from-[#FFA14A]/12 via-card to-card p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="size-4 text-[#C86A12] dark:text-[#FFB15C]" />
              Ready to publish?
            </div>
            <ul className="mt-3 grid gap-2 text-xs leading-5 text-muted-foreground">
              {[
                "Active jobs appear on the public job board",
                "Edit or close this role from Manage jobs",
                "Track every applicant in one place",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#C86A12] dark:text-[#FFB15C]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between xl:col-span-2">
          <p className="px-1 text-xs leading-5 text-muted-foreground">
            {isAlreadyActive
              ? "Saving changes updates this live role. Moving it to drafts hides it from the job board."
              : publishBlocked
                ? "Publishing is paused. You can still save this role as a draft."
                : "Publishing makes this role visible on the public job board."}
          </p>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button
              variant="ghost"
              size="lg"
              className="h-10"
              render={<Link href="/dashboard/recruiter/jobs" />}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              name="status"
              value="draft"
              variant="outline"
              size="lg"
              className="h-10 px-4"
              disabled={pending}
              onClick={() => setIntent("draft")}
            >
              {pending && intent === "draft" ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Save />
              )}
              {isEditing && isAlreadyActive ? "Move to draft" : "Save as draft"}
            </Button>
            <Button
              type="submit"
              name="status"
              value="active"
              size="lg"
              className="h-10 bg-[#FFA14A] px-4 text-[#221407] hover:bg-[#ffb46e]"
              disabled={pending || publishBlocked}
              onClick={() => setIntent("active")}
            >
              {pending && intent === "active" ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Send />
              )}
              {isEditing && isAlreadyActive
                ? "Save changes"
                : job?.status === "closed"
                  ? "Reopen job"
                  : "Publish job"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
