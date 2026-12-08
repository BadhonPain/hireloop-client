import {
  buildJobSearchParams,
  type JobSearchFilters,
} from "@/lib/job-search"
import type {
  ApplicationStatus,
  ApplyToJobResponse,
  JobApplicationSummary,
  JobSalary,
  JobSeekerApplicationsResponse,
  JobStatus,
  JobType,
  PublicJobDetailResponse,
  PublicJobsResponse,
  RecruiterApplicantsResponse,
  RecruiterJob,
  RecruiterPlan,
  RecruiterWorkspace,
  SeekerPlan,
} from "@/lib/jobs"

const API_URL = process.env.HIRELOOP_API_URL ?? "http://localhost:5000"
const API_SECRET = process.env.HIRELOOP_API_SECRET ?? ""

type ApiErrorBody = {
  error?: string
  fieldErrors?: Record<string, string[]>
}

export class HireloopApiError extends Error {
  status: number
  fieldErrors?: Record<string, string[]>

  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message)
    this.name = "HireloopApiError"
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export type JobPayload = {
  title: string
  category: string
  type: JobType
  status: "active" | "draft"
  companyName: string
  location: {
    city: string
    country: string
    remote: boolean
  }
  salary: JobSalary | null
  deadline: string
  responsibilities: string
  requirements: string
  benefits: string | null
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
}

async function sendRequest<T>(
  path: string,
  options: RequestOptions,
  headers: Record<string, string>
): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "content-type": "application/json",
        ...headers,
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
    })
  } catch {
    throw new HireloopApiError(
      "We couldn't reach the job service right now. Please try again.",
      503
    )
  }

  const text = await response.text()
  let data: unknown = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const errorBody = (data ?? {}) as ApiErrorBody

    throw new HireloopApiError(
      errorBody.error ?? "We couldn't complete that request. Please try again.",
      response.status,
      errorBody.fieldErrors
    )
  }

  return data as T
}

async function request<T>(
  path: string,
  userId: string,
  options: RequestOptions = {}
): Promise<T> {
  if (!API_SECRET) {
    throw new HireloopApiError(
      "The job service is not configured. Please try again later.",
      500
    )
  }

  return sendRequest<T>(path, options, {
    "x-api-secret": API_SECRET,
    "x-user-id": userId,
  })
}

async function publicRequest<T>(path: string): Promise<T> {
  return sendRequest<T>(
    path,
    {},
    API_SECRET ? { "x-api-secret": API_SECRET } : {}
  )
}

export async function fetchWorkspace(
  userId: string
): Promise<RecruiterWorkspace> {
  return request<RecruiterWorkspace>("/workspace", userId)
}

export async function fetchJobs(userId: string): Promise<RecruiterJob[]> {
  const data = await request<{ jobs: RecruiterJob[] }>("/jobs", userId)
  return data.jobs
}

export async function fetchJob(
  userId: string,
  jobId: string
): Promise<RecruiterJob | null> {
  try {
    const data = await request<{ job: RecruiterJob }>(
      `/jobs/${encodeURIComponent(jobId)}`,
      userId
    )
    return data.job
  } catch (error) {
    if (error instanceof HireloopApiError && error.status === 404) {
      return null
    }

    throw error
  }
}

export async function createJobRequest(
  userId: string,
  payload: JobPayload
): Promise<{ jobId: string; jobStatus: JobStatus; message: string }> {
  return request<{ jobId: string; jobStatus: JobStatus; message: string }>(
    "/jobs",
    userId,
    { method: "POST", body: payload }
  )
}

export async function updateJobRequest(
  userId: string,
  jobId: string,
  payload: JobPayload
): Promise<{ jobId: string; jobStatus: JobStatus; message: string }> {
  return request<{ jobId: string; jobStatus: JobStatus; message: string }>(
    `/jobs/${encodeURIComponent(jobId)}`,
    userId,
    { method: "PATCH", body: payload }
  )
}

export async function setJobStatusRequest(
  userId: string,
  jobId: string,
  status: "active" | "closed"
): Promise<{ id: string; title: string; status: JobStatus; message: string }> {
  return request<{
    id: string
    title: string
    status: JobStatus
    message: string
  }>(`/jobs/${encodeURIComponent(jobId)}/status`, userId, {
    method: "PATCH",
    body: { status },
  })
}

export async function deleteJobRequest(
  userId: string,
  jobId: string
): Promise<{ id: string; title: string; message: string }> {
  return request<{ id: string; title: string; message: string }>(
    `/jobs/${encodeURIComponent(jobId)}`,
    userId,
    { method: "DELETE" }
  )
}

export async function fetchPublicJobs(
  filters: JobSearchFilters
): Promise<PublicJobsResponse> {
  const query = buildJobSearchParams(filters).toString()

  return publicRequest<PublicJobsResponse>(
    `/public/jobs${query ? `?${query}` : ""}`
  )
}

export async function fetchPublicJob(
  jobId: string
): Promise<PublicJobDetailResponse | null> {
  try {
    return await publicRequest<PublicJobDetailResponse>(
      `/public/jobs/${encodeURIComponent(jobId)}`
    )
  } catch (error) {
    if (error instanceof HireloopApiError && error.status === 404) {
      return null
    }

    throw error
  }
}

export async function fetchJobApplication(
  userId: string,
  jobId: string
): Promise<JobApplicationSummary | null> {
  const data = await request<{ application: JobApplicationSummary | null }>(
    `/public/jobs/${encodeURIComponent(jobId)}/application`,
    userId
  )

  return data.application
}

export async function applyToJobRequest(
  userId: string,
  jobId: string,
  coverLetter: string
): Promise<ApplyToJobResponse> {
  return request<ApplyToJobResponse>(
    `/public/jobs/${encodeURIComponent(jobId)}/apply`,
    userId,
    {
      method: "POST",
      body: { coverLetter },
    }
  )
}

export async function fetchSeekerApplications(
  userId: string,
  jobId?: string
): Promise<JobSeekerApplicationsResponse> {
  const query = jobId ? `?jobId=${encodeURIComponent(jobId)}` : ""

  return request<JobSeekerApplicationsResponse>(
    `/public/applications${query}`,
    userId
  )
}

export type StripeSeekerPlanUpdate = {
  userId: string
  plan: SeekerPlan
  customerId: string | null
  subscriptionId: string
  subscriptionStatus: string
  eventId: string
  eventCreated: number
}

export async function updateSeekerPlanFromStripe(
  payload: StripeSeekerPlanUpdate
): Promise<{ updated: boolean; stale?: boolean }> {
  if (!API_SECRET) {
    throw new HireloopApiError(
      "The job service is not configured. Please try again later.",
      500
    )
  }

  return sendRequest<{ updated: boolean; stale?: boolean }>(
    "/billing/seeker-plan",
    { method: "POST", body: payload },
    { "x-api-secret": API_SECRET }
  )
}

export type StripeRecruiterPlanUpdate = {
  userId: string
  plan: RecruiterPlan
  customerId: string | null
  subscriptionId: string
  subscriptionStatus: string
  eventId: string
  eventCreated: number
}

export async function updateRecruiterPlanFromStripe(
  payload: StripeRecruiterPlanUpdate
): Promise<{ updated: boolean; stale?: boolean }> {
  if (!API_SECRET) {
    throw new HireloopApiError(
      "The job service is not configured. Please try again later.",
      500
    )
  }

  return sendRequest<{ updated: boolean; stale?: boolean }>(
    "/billing/recruiter-plan",
    { method: "POST", body: payload },
    { "x-api-secret": API_SECRET }
  )
}

export async function fetchJobApplicants(
  userId: string,
  jobId: string
): Promise<RecruiterApplicantsResponse> {
  return request<RecruiterApplicantsResponse>(
    `/jobs/${encodeURIComponent(jobId)}/applicants`,
    userId
  )
}

export async function updateJobApplicantStatusRequest(
  userId: string,
  jobId: string,
  applicationId: string,
  status: ApplicationStatus
): Promise<{ applicationId: string; status: ApplicationStatus; message: string }> {
  return request<{
    applicationId: string
    status: ApplicationStatus
    message: string
  }>(
    `/jobs/${encodeURIComponent(jobId)}/applicants/${encodeURIComponent(applicationId)}/status`,
    userId,
    {
      method: "PATCH",
      body: { status },
    }
  )
}
