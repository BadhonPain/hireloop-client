import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { getRecruiterWorkspace } from "@/lib/jobs-data"
import { isUserRole } from "@/lib/roles"

import { PostJobForm } from "./post-job-form"

export default async function PostJobPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in")
  }

  const role = (session.user as { role?: unknown }).role

  if (!isUserRole(role) || role !== "recruiter") {
    redirect(`/dashboard/${isUserRole(role) ? role : "seeker"}`)
  }

  const workspace = await getRecruiterWorkspace(session.user.id)

  return <PostJobForm workspace={workspace} />
}
