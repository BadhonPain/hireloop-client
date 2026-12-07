import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  BriefcaseBusiness,
  Building2,
  Globe2,
  SearchX,
  Sparkles,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import ctaBg from "@/app/images/cta-bg.png"
import { ActiveJobFilters } from "@/components/jobs/active-job-filters"
import { JobCard } from "@/components/jobs/job-card"
import { JobFilterPanel } from "@/components/jobs/job-filter-panel"
import { JobFilterSheet } from "@/components/jobs/job-filter-sheet"
import { JobPagination } from "@/components/jobs/job-pagination"
import { JobSearchBar } from "@/components/jobs/job-search-bar"
import { JobSortSelect } from "@/components/jobs/job-sort-select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { HireloopApiError } from "@/lib/hireloop-api"
import {
  hasActiveJobSearchFilters,
  parseJobSearchParams,
  type JobSearchFilters,
} from "@/lib/job-search"
import type {
  PublicJobFacets,
  PublicJobsResponse,
  PublicJobStats,
} from "@/lib/jobs"
import { getPublicJobs } from "@/lib/jobs-data"

export const metadata: Metadata = {
  title: "Browse jobs · Hireloop",
  description:
    "Search thousands of open roles by keyword, location, job type, category, and salary. Find your next role on Hireloop.",
}

const popularSearches = [
  "Product designer",
  "Frontend developer",
  "Data analyst",
  "Remote",
]

const emptyFacets: PublicJobFacets = {
  total: 0,
  remoteCount: 0,
  categories: [],
  types: [],
  locations: [],
}

const emptyStats: PublicJobStats = {
  activeJobs: 0,
  companies: 0,
  seekers: 0,
}

function StatCard({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon
  value: string
  label: string
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
      <span className="grid size-9 place-items-center rounded-xl bg-[#FFA14A]/12 text-[#FFB15C]">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-white/45">{label}</p>
    </div>
  )
}

function EmptyResults({ filters }: { filters: JobSearchFilters }) {
  const hasFilters = hasActiveJobSearchFilters(filters)

  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-white/5 text-white/45">
        <SearchX className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-white">
        {hasFilters ? "No jobs match these filters" : "No jobs are live yet"}
      </h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-white/45">
        {hasFilters
          ? "Try removing a filter or searching for a broader keyword. New roles are added every day."
          : "Recruiters are still setting up their first roles. Check back soon or explore companies hiring on Hireloop."}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {hasFilters && (
          <Button
            className="bg-[#FFA14A] text-[#221407] hover:bg-[#ffb46e]"
            render={<Link href="/jobs" />}
          >
            Clear all filters
          </Button>
        )}
        <Button
          variant="outline"
          className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white"
          render={<Link href="/companies" />}
        >
          Explore companies
        </Button>
      </div>
    </div>
  )
}

function ErrorResults({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6">
      <h3 className="text-base font-semibold text-white">
        Couldn&apos;t load jobs
      </h3>
      <p className="mt-1 text-sm leading-6 text-white/55">{message}</p>
      <Button
        variant="outline"
        className="mt-4 border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        render={<Link href="/jobs" />}
      >
        Try again
      </Button>
    </div>
  )
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const filters = parseJobSearchParams(params)

  let result: PublicJobsResponse | null = null
  let errorMessage: string | null = null

  try {
    result = await getPublicJobs(filters)
  } catch (error) {
    errorMessage =
      error instanceof HireloopApiError
        ? error.message
        : "We couldn't load jobs right now. Please try again in a moment."
  }

  const facets = result?.facets ?? emptyFacets
  const stats = result?.stats ?? emptyStats
  const total = result?.total ?? 0
  const page = result?.page ?? 1
  const pageSize = result?.pageSize ?? 9
  const totalPages = result?.totalPages ?? 1
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1
  const rangeEnd = Math.min(page * pageSize, total)

  return (
    <main className="min-h-screen bg-[#05050b] text-white">
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Image
          src={ctaBg}
          alt=""
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover opacity-40"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,5,11,0.98)_0%,rgba(5,5,11,0.9)_55%,rgba(5,5,11,0.55)_100%)]" />
        <div className="pointer-events-none absolute -top-40 right-0 -z-10 size-[32rem] rounded-full bg-[#5C52FD]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 left-1/4 -z-10 size-[26rem] rounded-full bg-[#FF8000]/10 blur-3xl" />

        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <Badge
              variant="outline"
              className="h-auto gap-2 rounded-full border-white/15 bg-white/5 px-3 py-1.5 text-[10px] tracking-[0.18em] text-white/80 uppercase backdrop-blur"
            >
              <Sparkles className="size-3.5 text-[#FFA14A]" aria-hidden="true" />
              {stats.activeJobs > 0
                ? `${stats.activeJobs.toLocaleString()} live roles right now`
                : "Smart job discovery"}
            </Badge>

            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl">
              Find work that{" "}
              <span className="text-[#FFA14A]">works for you.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-white/60 sm:text-lg">
              Search hand-picked roles from verified companies, then filter by
              type, location, salary, and category to find the right fit.
            </p>

            <div className="mt-7">
              <JobSearchBar filters={filters} />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/45">
              <span>Popular:</span>
              {popularSearches.map((term) => (
                <Link
                  key={term}
                  href={`/jobs?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/65 transition-colors hover:border-white/20 hover:text-white"
                >
                  {term}
                </Link>
              ))}
              <Link
                href="/jobs?remote=true"
                className="rounded-full border border-[#FFA14A]/25 bg-[#FFA14A]/10 px-3 py-1 font-medium text-[#FFB15C] transition-colors hover:border-[#FFA14A]/40 hover:bg-[#FFA14A]/15"
              >
                Remote only
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard
              icon={BriefcaseBusiness}
              value={stats.activeJobs.toLocaleString()}
              label="Active jobs"
            />
            <StatCard
              icon={Building2}
              value={stats.companies.toLocaleString()}
              label="Hiring companies"
            />
            <StatCard
              icon={UsersRound}
              value={stats.seekers.toLocaleString()}
              label="Job seekers"
            />
            <StatCard
              icon={Globe2}
              value={facets.remoteCount.toLocaleString()}
              label="Remote roles"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <JobFilterPanel filters={filters} facets={facets} />
          </aside>

          <div className="min-w-0">
            <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-white/35 uppercase">
                  Open roles
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {total === 0
                    ? "No roles found"
                    : `${total.toLocaleString()} ${total === 1 ? "role" : "roles"} found`}
                </h2>
                <p className="mt-1 text-sm text-white/45">
                  {total > 0
                    ? `Showing ${rangeStart}–${rangeEnd} of ${total.toLocaleString()}`
                    : "Adjust your search or filters to see more roles."}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="lg:hidden">
                  <JobFilterSheet filters={filters} facets={facets} />
                </div>
                <JobSortSelect value={filters.sort} />
              </div>
            </div>

            <div className="mt-4">
              <ActiveJobFilters filters={filters} />
            </div>

            <div className="mt-6">
              {errorMessage ? (
                <ErrorResults message={errorMessage} />
              ) : result && result.jobs.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {result.jobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <EmptyResults filters={filters} />
              )}
            </div>

            {result && result.jobs.length > 0 && (
              <JobPagination
                filters={filters}
                page={page}
                totalPages={totalPages}
              />
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
