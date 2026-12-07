import Link from "next/link"
import { SearchX } from "lucide-react"

import { Button } from "@/components/ui/button"

export default function JobNotFound() {
  return (
    <main className="grid min-h-[calc(100svh-5rem)] place-items-center bg-[#05050b] px-4 text-white">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-white/5 text-white/40">
          <SearchX className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">
          This role is no longer available
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/50">
          The job may have been filled, closed by the recruiter, or removed from
          Hireloop. Browse the latest open roles to find your next opportunity.
        </p>
        <Button
          className="mt-6 bg-[#FFA14A] text-[#221407] hover:bg-[#ffb46e]"
          render={<Link href="/jobs" />}
        >
          Browse open jobs
        </Button>
      </div>
    </main>
  )
}
