"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import {
  deleteJobRequest,
  HireloopApiError,
  setJobStatusRequest,
} from "@/lib/hireloop-api"
import { isUserRole } from "@/lib/roles"

export type JobActionResult = {
  ok: boolean
  message: string
}

type RecruiterUserIdResult = { error: string } | { userId: string }

async function getRecruiterUserId(): Promise<RecruiterUserIdResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user?.id) {
    return { error: "Your session has expired. Please sign in again." } as const
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "recruiter") {
    return { error: "Only recruiter accounts can manage jobs." } as const
  }

  return { userId: session.user.id } as const
}

function revalidateJobPaths() {
  revalidatePath("/dashboard/recruiter/jobs")
  revalidatePath("/dashboard/recruiter")
  revalidatePath("/jobs")
}

function toActionError(error: unknown, fallback: string): JobActionResult {
  if (error instanceof HireloopApiError) {
    return { ok: false, message: error.message }
  }

  return { ok: false, message: fallback }
}

export async function setJobStatus(
  jobId: string,
  nextStatus: "active" | "closed"
): Promise<JobActionResult> {
  const recruiter = await getRecruiterUserId()

  if ("error" in recruiter) {
    return { ok: false, message: recruiter.error }
  }

  if (nextStatus !== "active" && nextStatus !== "closed") {
    return { ok: false, message: "That job status isn't supported." }
  }

  try {
    const result = await setJobStatusRequest(
      recruiter.userId,
      jobId,
      nextStatus
    )

    revalidateJobPaths()

    return { ok: true, message: result.message }
  } catch (error) {
    return toActionError(
      error,
      "We couldn't update this job right now. Please try again."
    )
  }
}

export async function deleteJob(jobId: string): Promise<JobActionResult> {
  const recruiter = await getRecruiterUserId()

  if ("error" in recruiter) {
    return { ok: false, message: recruiter.error }
  }

  try {
    const result = await deleteJobRequest(recruiter.userId, jobId)

    revalidateJobPaths()

    return { ok: true, message: result.message }
  } catch (error) {
    return toActionError(
      error,
      "We couldn't delete this job right now. Please try again."
    )
  }
}
