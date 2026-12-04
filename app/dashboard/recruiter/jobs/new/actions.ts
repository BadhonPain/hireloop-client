"use server"

import { headers } from "next/headers"
import { z } from "zod"

import { auth } from "@/lib/auth"
import {
  createJobRequest,
  HireloopApiError,
  updateJobRequest,
  type JobPayload,
} from "@/lib/hireloop-api"
import {
  jobFormSchema,
  type JobFormData,
  type JobFormState,
  type JobStatus,
} from "@/lib/jobs"
import { isUserRole } from "@/lib/roles"

function getString(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === "string" ? value : ""
}

function getOptionalNumber(formData: FormData, key: string) {
  const value = getString(formData, key).trim()

  if (!value) {
    return undefined
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : Number.NaN
}

function getDeadline(formData: FormData) {
  const value = getString(formData, "deadline").trim()

  if (!value) {
    return new Date(Number.NaN)
  }

  return new Date(`${value}T00:00:00.000Z`)
}

type RecruiterSession = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>

async function getRecruiterSession(): Promise<
  { error: JobFormState } | { session: RecruiterSession }
> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user?.id) {
    return {
      error: {
        status: "error",
        message: "Your session has expired. Please sign in again.",
      },
    }
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "recruiter") {
    return {
      error: {
        status: "error",
        message: "Only recruiter accounts can manage jobs.",
      },
    }
  }

  return { session }
}

function parseJobForm(formData: FormData) {
  const status: Extract<JobStatus, "active" | "draft"> =
    getString(formData, "status") === "draft" ? "draft" : "active"

  const parsed = jobFormSchema.safeParse({
    title: getString(formData, "title"),
    category: getString(formData, "category"),
    type: getString(formData, "type"),
    city: getString(formData, "city"),
    country: getString(formData, "country"),
    isRemote: formData.get("isRemote") === "on",
    salaryMin: getOptionalNumber(formData, "salaryMin"),
    salaryMax: getOptionalNumber(formData, "salaryMax"),
    currency: getString(formData, "currency"),
    deadline: getDeadline(formData),
    responsibilities: getString(formData, "responsibilities"),
    requirements: getString(formData, "requirements"),
    benefits: getString(formData, "benefits"),
    status,
    companyName: getString(formData, "companyName"),
  })

  return { status, parsed }
}

function toJobPayload(data: JobFormData): JobPayload {
  return {
    title: data.title,
    category: data.category,
    type: data.type,
    status: data.status,
    companyName: data.companyName,
    location: {
      city: data.city,
      country: data.country,
      remote: data.isRemote,
    },
    salary:
      data.salaryMin !== undefined || data.salaryMax !== undefined
        ? {
            min: data.salaryMin ?? null,
            max: data.salaryMax ?? null,
            currency: data.currency,
          }
        : null,
    deadline: data.deadline.toISOString(),
    responsibilities: data.responsibilities,
    requirements: data.requirements,
    benefits: data.benefits || null,
  }
}

function toApiErrorState(error: unknown): JobFormState {
  if (error instanceof HireloopApiError) {
    return {
      status: "error",
      message: error.message,
      fieldErrors: error.fieldErrors,
    }
  }

  return {
    status: "error",
    message: "We couldn't save this job right now. Please try again.",
  }
}

export async function createJob(
  _previousState: JobFormState,
  formData: FormData
): Promise<JobFormState> {
  const recruiter = await getRecruiterSession()

  if ("error" in recruiter) {
    return recruiter.error
  }

  const { parsed } = parseJobForm(formData)

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    }
  }

  try {
    const result = await createJobRequest(
      recruiter.session.user.id,
      toJobPayload(parsed.data)
    )

    return {
      status: "success",
      jobId: result.jobId,
      jobStatus: result.jobStatus,
      message: result.message,
    }
  } catch (error) {
    return toApiErrorState(error)
  }
}

export async function updateJob(
  jobId: string,
  _previousState: JobFormState,
  formData: FormData
): Promise<JobFormState> {
  const recruiter = await getRecruiterSession()

  if ("error" in recruiter) {
    return recruiter.error
  }

  const { parsed } = parseJobForm(formData)

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    }
  }

  try {
    const result = await updateJobRequest(
      recruiter.session.user.id,
      jobId,
      toJobPayload(parsed.data)
    )

    return {
      status: "success",
      jobId: result.jobId,
      jobStatus: result.jobStatus,
      message: result.message,
    }
  } catch (error) {
    return toApiErrorState(error)
  }
}
