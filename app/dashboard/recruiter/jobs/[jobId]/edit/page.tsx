import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { getRecruiterJob, getRecruiterWorkspace } from "@/lib/jobs-data"
import { isUserRole } from "@/lib/roles"

import { PostJobForm } from "../../new/post-job-form"

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ jobId: string }>
}) {
  const { jobId } = await params
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in")
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "recruiter") {
    redirect(`/dashboard/${isUserRole(role) ? role : "seeker"}`)
  }

  const [workspace, job] = await Promise.all([
    getRecruiterWorkspace(session.user.id),
    getRecruiterJob(session.user.id, jobId),
  ])

  if (!job) {
    notFound()
  }

  return <PostJobForm workspace={workspace} job={job} />
}
