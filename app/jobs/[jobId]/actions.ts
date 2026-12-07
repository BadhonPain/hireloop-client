"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import { applyToJobRequest, HireloopApiError } from "@/lib/hireloop-api"
import { isUserRole } from "@/lib/roles"

export type ApplyToJobResult = {
  ok: boolean
  message: string
}

export async function applyToJob(
  jobId: string,
  coverLetter: string
): Promise<ApplyToJobResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user?.id) {
    return { ok: false, message: "Please sign in to apply for this role." }
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "seeker") {
    return {
      ok: false,
      message: "Only job seeker accounts can apply to roles.",
    }
  }

  try {
    const result = await applyToJobRequest(
      session.user.id,
      jobId,
      coverLetter
    )

    revalidatePath(`/jobs/${jobId}`)
    revalidatePath("/jobs")

    return { ok: true, message: result.message }
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof HireloopApiError
          ? error.message
          : "We couldn't submit your application right now. Please try again.",
    }
  }
}
