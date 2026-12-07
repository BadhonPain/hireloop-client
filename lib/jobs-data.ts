import {
  fetchJob,
  fetchJobApplication,
  fetchJobApplicants,
  fetchJobs,
  fetchPublicJob,
  fetchPublicJobs,
  fetchSeekerApplications,
  fetchWorkspace,
} from "@/lib/hireloop-api"
import type { JobSearchFilters } from "@/lib/job-search"
import type {
  JobApplicationSummary,
  JobSeekerApplicationsResponse,
  PublicJobDetailResponse,
  PublicJobsResponse,
  RecruiterApplicantsResponse,
  RecruiterJob,
  RecruiterWorkspace,
} from "@/lib/jobs"

export async function getRecruiterJobs(
  recruiterId: string
): Promise<RecruiterJob[]> {
  return fetchJobs(recruiterId)
}

export async function getRecruiterJob(
  recruiterId: string,
  jobId: string
): Promise<RecruiterJob | null> {
  return fetchJob(recruiterId, jobId)
}

export async function getRecruiterWorkspace(
  recruiterId: string
): Promise<RecruiterWorkspace> {
  return fetchWorkspace(recruiterId)
}

export async function getPublicJobs(
  filters: JobSearchFilters
): Promise<PublicJobsResponse> {
  return fetchPublicJobs(filters)
}

export async function getPublicJob(
  jobId: string
): Promise<PublicJobDetailResponse | null> {
  return fetchPublicJob(jobId)
}

export async function getJobApplication(
  userId: string,
  jobId: string
): Promise<JobApplicationSummary | null> {
  return fetchJobApplication(userId, jobId)
}

export async function getSeekerApplications(
  userId: string,
  jobId?: string
): Promise<JobSeekerApplicationsResponse> {
  return fetchSeekerApplications(userId, jobId)
}

export async function getJobApplicants(
  recruiterId: string,
  jobId: string
): Promise<RecruiterApplicantsResponse> {
  return fetchJobApplicants(recruiterId, jobId)
}
