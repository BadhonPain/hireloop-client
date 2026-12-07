"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Loader2,
  Send,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"

import { applyToJob } from "@/app/jobs/[jobId]/actions"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { authClient } from "@/lib/auth-client"
import {
  applicationStatusLabels,
  type JobApplicationSummary,
} from "@/lib/jobs"
import { isUserRole } from "@/lib/roles"

export function JobApplyButton({
  jobId,
  jobTitle,
  isExpired,
  initialApplication,
}: {
  jobId: string
  jobTitle: string
  isExpired: boolean
  initialApplication: JobApplicationSummary | null
}) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [application, setApplication] =
    useState<JobApplicationSummary | null>(initialApplication)
  const [open, setOpen] = useState(false)
  const [coverLetter, setCoverLetter] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const role =
    session && isUserRole(session.user.role) ? session.user.role : null

  if (isPending) {
    return (
      <Button
        size="lg"
        disabled
        className="h-11 w-full rounded-xl bg-[#FF8A00] text-[#160d02] sm:w-auto"
      >
        <Loader2 className="animate-spin" aria-hidden="true" />
        Checking your account...
      </Button>
    )
  }

  if (!session) {
    return (
      <Button
        size="lg"
        className="h-11 w-full gap-2 rounded-xl bg-[#FF8A00] px-5 text-[#160d02] hover:bg-[#ffa02b] sm:w-auto"
        render={
          <Link
            href={`/sign-in?next=${encodeURIComponent(`/jobs/${jobId}`)}`}
          />
        }
      >
        <Send aria-hidden="true" />
        Sign in to apply
      </Button>
    )
  }

  if (role !== "seeker") {
    return (
      <Button
        size="lg"
        disabled
        className="h-11 w-full rounded-xl sm:w-auto"
        title="Only job seeker accounts can apply to roles."
      >
        Seeker accounts only
      </Button>
    )
  }

  if (application) {
    return (
      <Button
        size="lg"
        disabled
        className="h-11 w-full gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 text-emerald-300 sm:w-auto"
      >
        <CheckCircle2 aria-hidden="true" />
        {applicationStatusLabels[application.status]}
      </Button>
    )
  }

  if (isExpired) {
    return (
      <Button
        size="lg"
        disabled
        className="h-11 w-full rounded-xl sm:w-auto"
      >
        Applications closed
      </Button>
    )
  }

  async function handleSubmit() {
    if (isSubmitting) {
      return
    }

    setError(null)
    setIsSubmitting(true)

    try {
      const result = await applyToJob(jobId, coverLetter.trim())

      if (!result.ok) {
        setError(result.message)
        return
      }

      setApplication({
        id: "submitted",
        status: "applied",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      setOpen(false)
      setCoverLetter("")
      toast.success("Application submitted", {
        description: result.message,
      })
      router.refresh()
    } catch {
      setError("Please check your connection and try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Button
        size="lg"
        onClick={() => {
          setError(null)
          setOpen(true)
        }}
        className="h-11 w-full gap-2 rounded-xl bg-[#FF8A00] px-5 text-[#160d02] hover:bg-[#ffa02b] sm:w-auto"
      >
        <Send aria-hidden="true" />
        Apply now
      </Button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogPortal>
          <AlertDialogOverlay className="bg-black/70" />
          <AlertDialogContent className="border-white/10 bg-[#0b0b16] text-white">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-white">
                Apply for {jobTitle}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-white/50">
                Your Hireloop profile will be shared with the hiring team. Add
                a short cover note if you&apos;d like to introduce yourself.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-2">
              <label
                htmlFor="cover-letter"
                className="text-sm font-medium text-white/75"
              >
                Cover letter{" "}
                <span className="font-normal text-white/35">(optional)</span>
              </label>
              <Textarea
                id="cover-letter"
                value={coverLetter}
                onChange={(event) => setCoverLetter(event.target.value)}
                maxLength={5000}
                disabled={isSubmitting}
                placeholder="Tell the hiring team why you're a great fit..."
                className="min-h-32 border-white/15 bg-white/5 text-white placeholder:text-white/30 focus-visible:border-[#FFA14A] focus-visible:ring-[#FFA14A]/20"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs leading-5 text-red-300">
                <TriangleAlert
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                {error}
              </div>
            )}

            <AlertDialogFooter>
              <AlertDialogClose
                render={
                  <Button variant="ghost" disabled={isSubmitting} />
                }
              >
                Cancel
              </AlertDialogClose>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-[#FF8A00] text-[#160d02] hover:bg-[#ffa02b]"
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Send aria-hidden="true" />
                )}
                {isSubmitting ? "Submitting..." : "Submit application"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialog>
    </>
  )
}
