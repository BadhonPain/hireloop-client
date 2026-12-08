"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import {
  HireloopApiError,
  updateJobApplicantStatusRequest,
} from "@/lib/hireloop-api"
import { isApplicationStatus } from "@/lib/jobs"
import { isUserRole } from "@/lib/roles"

export type UpdateApplicantStatusResult = {
  ok: boolean
  message: string
}

export async function updateApplicantStatus(
  jobId: string,
  applicationId: string,
  status: string
): Promise<UpdateApplicantStatusResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user?.id) {
    return { ok: false, message: "Please sign in to update applicant status." }
  }

  const role = (session.user as { role?: unknown }).role
  if (!isUserRole(role) || role !== "recruiter") {
    return {
      ok: false,
      message: "Only recruiter accounts can update applicant status.",
    }
  }

  if (!jobId.trim() || !applicationId.trim() || !isApplicationStatus(status)) {
    return { ok: false, message: "Choose a valid application status." }
  }

  try {
    const result = await updateJobApplicantStatusRequest(
      session.user.id,
      jobId,
      applicationId,
      status
    )

    revalidatePath(
      `/dashboard/recruiter/jobs/${encodeURIComponent(jobId)}/applicants`
    )
    revalidatePath("/dashboard/recruiter/jobs")

    return { ok: true, message: result.message }
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof HireloopApiError
          ? error.message
          : "We couldn't update this application. Please try again.",
    }
  }
}
