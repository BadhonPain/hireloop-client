"use client"

import { SlidersHorizontal } from "lucide-react"

import { JobFilterFields } from "@/components/jobs/job-filter-fields"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import type { PublicJobFacets } from "@/lib/jobs"
import {
  countActiveJobSearchFilters,
  type JobSearchFilters,
} from "@/lib/job-search"

export function JobFilterSheet({
  filters,
  facets,
}: {
  filters: JobSearchFilters
  facets: PublicJobFacets
}) {
  const activeCount = countActiveJobSearchFilters(filters)

  return (
    <Sheet>
      <SheetTrigger className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 focus-visible:border-[#FFA14A] focus-visible:ring-3 focus-visible:ring-[#FFA14A]/20 focus-visible:outline-none">
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
        {activeCount > 0 && (
          <span className="grid size-5 place-items-center rounded-full bg-[#FFA14A] text-[10px] font-bold text-[#221407]">
            {activeCount}
          </span>
        )}
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full max-w-sm overflow-y-auto border-white/10 bg-[#0b0b16] text-white"
      >
        <SheetHeader className="border-b border-white/10">
          <SheetTitle className="text-white">Filter jobs</SheetTitle>
          <SheetDescription className="text-white/45">
            Narrow the results by type, category, location, salary, and more.
          </SheetDescription>
        </SheetHeader>

        <form action="/jobs" method="get" className="px-4 pb-6">
          <JobFilterFields
            filters={filters}
            facets={facets}
            idPrefix="mobile-filters"
          />

          <Button
            type="submit"
            className="mt-6 h-10 w-full rounded-xl bg-[#FF8A00] text-[#160d02] hover:bg-[#ffa02b]"
          >
            Show results
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  )
}
