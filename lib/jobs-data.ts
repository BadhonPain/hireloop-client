import {
  fetchJob,
  fetchJobs,
  fetchWorkspace,
} from "@/lib/hireloop-api"
import type {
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
