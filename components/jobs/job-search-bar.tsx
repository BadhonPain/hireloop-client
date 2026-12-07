import { ArrowRight, MapPin, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { JobSearchFilters } from "@/lib/job-search"

export function JobSearchBar({ filters }: { filters: JobSearchFilters }) {
  return (
    <form
      action="/jobs"
      method="get"
      role="search"
      className="rounded-2xl border border-white/15 bg-white/[0.06] p-2 shadow-2xl shadow-black/30 backdrop-blur-xl sm:flex sm:items-center sm:gap-1"
    >
      {filters.types.map((type) => (
        <input key={type} type="hidden" name="type" value={type} />
      ))}
      {filters.categories.map((category) => (
        <input
          key={category}
          type="hidden"
          name="category"
          value={category}
        />
      ))}
      {filters.remoteOnly && (
        <input type="hidden" name="remote" value="true" />
      )}
      {filters.minSalary && (
        <input type="hidden" name="minSalary" value={filters.minSalary} />
      )}
      {filters.postedWithin && (
        <input
          type="hidden"
          name="postedWithin"
          value={filters.postedWithin}
        />
      )}
      {filters.sort !== "newest" && (
        <input type="hidden" name="sort" value={filters.sort} />
      )}

      <div className="relative min-w-0 flex-1">
        <label htmlFor="job-search" className="sr-only">
          Job title, company, or keyword
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40"
          aria-hidden="true"
        />
        <Input
          id="job-search"
          name="q"
          defaultValue={filters.q}
          placeholder="Job title, company, or keyword"
          className="h-11 border-0 bg-transparent pl-10 text-white placeholder:text-white/40 focus-visible:ring-0 md:h-11"
        />
      </div>

      <div className="my-2 h-px w-full bg-white/10 sm:mx-1 sm:my-0 sm:h-8 sm:w-px" />

      <div className="relative min-w-0 sm:w-52">
        <label htmlFor="job-location-search" className="sr-only">
          Location
        </label>
        <MapPin
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40"
          aria-hidden="true"
        />
        <Input
          id="job-location-search"
          name="location"
          defaultValue={filters.location}
          placeholder="Location or remote"
          className="h-11 border-0 bg-transparent pl-10 text-white placeholder:text-white/40 focus-visible:ring-0 md:h-11"
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="mt-2 h-11 w-full gap-2 rounded-xl bg-[#FF8A00] px-5 text-[#160d02] hover:bg-[#ffa02b] sm:mt-0 sm:w-auto"
      >
        Search jobs
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
    </form>
  )
}
