import Link from "next/link"
import { SlidersHorizontal } from "lucide-react"

import { JobFilterFields } from "@/components/jobs/job-filter-fields"
import { Button } from "@/components/ui/button"
import type { PublicJobFacets } from "@/lib/jobs"
import {
  countActiveJobSearchFilters,
  type JobSearchFilters,
} from "@/lib/job-search"

export function JobFilterPanel({
  filters,
  facets,
}: {
  filters: JobSearchFilters
  facets: PublicJobFacets
}) {
  const activeCount = countActiveJobSearchFilters(filters)

  return (
    <div className="sticky top-24 rounded-2xl border border-white/10 bg-white/[0.025] p-5 shadow-xl shadow-black/10">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <SlidersHorizontal className="size-4 text-[#FFB15C]" aria-hidden="true" />
          Filters
          {activeCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-[#FFA14A] text-[10px] font-bold text-[#221407]">
              {activeCount}
            </span>
          )}
        </h2>

        {activeCount > 0 && (
          <Link
            href="/jobs"
            className="text-xs font-medium text-white/45 transition-colors hover:text-white"
          >
            Clear all
          </Link>
        )}
      </div>

      <form action="/jobs" method="get" className="mt-5">
        <JobFilterFields
          filters={filters}
          facets={facets}
          idPrefix="desktop-filters"
        />

        <Button
          type="submit"
          className="mt-6 h-10 w-full rounded-xl bg-[#FF8A00] text-[#160d02] hover:bg-[#ffa02b]"
        >
          Apply filters
        </Button>
      </form>
    </div>
  )
}
