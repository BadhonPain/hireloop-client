import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { HireloopApiError } from "@/lib/hireloop-api"
import { getRecruiterJobs, getRecruiterWorkspace } from "@/lib/jobs-data"
import { isUserRole } from "@/lib/roles"

import { ManageJobs } from "./manage-jobs"

export default async function ManageJobsPage() {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session?.user) {
        redirect("/sign-in")
    }

    const role = (session.user as { role?: unknown }).role

    if (!isUserRole(role) || role !== "recruiter") {
        redirect(`/dashboard/${isUserRole(role) ? role : "seeker"}`)
    }

    let result: [
        Awaited<ReturnType<typeof getRecruiterWorkspace>>,
        Awaited<ReturnType<typeof getRecruiterJobs>>,
    ] | null = null

    try {
        result = await Promise.all([
            getRecruiterWorkspace(session.user.id),
            getRecruiterJobs(session.user.id),
        ])
    } catch (error) {
        const message =
            error instanceof HireloopApiError
                ? error.message
                : "We couldn't load your job posts right now."

        return (
            <div className="mx-auto w-full max-w-6xl rounded-2xl border border-destructive/25 bg-destructive/5 p-6">
                <h1 className="text-lg font-semibold">Couldn&apos;t load Manage Jobs</h1>
                <p className="mt-1 text-sm text-muted-foreground">{message}</p>
            </div>
        )
    }

    const [workspace, jobs] = result

    return <ManageJobs jobs={jobs} workspace={workspace} />
}
