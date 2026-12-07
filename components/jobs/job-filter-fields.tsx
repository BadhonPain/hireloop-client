import {
  JOB_CATEGORIES,
  JOB_TYPE_OPTIONS,
  type PublicJobFacets,
} from "@/lib/jobs"
import {
  JOB_MIN_SALARY_OPTIONS,
  JOB_POSTED_WITHIN_OPTIONS,
  type JobSearchFilters,
} from "@/lib/job-search"

function countFor(
  facets: { value: string; count: number }[],
  value: string
) {
  return facets.find((facet) => facet.value === value)?.count ?? 0
}

export function JobFilterFields({
  filters,
  facets,
  idPrefix,
}: {
  filters: JobSearchFilters
  facets: PublicJobFacets
  idPrefix: string
}) {
  const categoryCounts = new Map(
    facets.categories.map((facet) => [facet.value, facet.count])
  )
  const sortedCategories = [...JOB_CATEGORIES].sort((a, b) => {
    const countDiff =
      (categoryCounts.get(b) ?? 0) - (categoryCounts.get(a) ?? 0)

    return countDiff !== 0 ? countDiff : a.localeCompare(b)
  })

  return (
    <div className="space-y-6">
      <input type="hidden" name="q" value={filters.q} />
      {filters.sort !== "newest" && (
        <input type="hidden" name="sort" value={filters.sort} />
      )}

      <fieldset>
        <legend className="text-xs font-semibold tracking-[0.16em] text-white/45 uppercase">
          Job type
        </legend>
        <div className="mt-3 space-y-2.5">
          {JOB_TYPE_OPTIONS.map((option) => {
            const checked = filters.types.includes(option.value)
            const count = countFor(facets.types, option.value)

            return (
              <label
                key={option.value}
                htmlFor={`${idPrefix}-type-${option.value}`}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-white/65 transition-colors hover:text-white"
              >
                <input
                  id={`${idPrefix}-type-${option.value}`}
                  type="checkbox"
                  name="type"
                  value={option.value}
                  defaultChecked={checked}
                  className="size-4 rounded border-white/20 bg-white/5 accent-[#FF8A00]"
                />
                <span className="flex-1">{option.label}</span>
                <span className="text-xs text-white/30">{count}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="h-px bg-white/10" />

      <fieldset>
        <legend className="text-xs font-semibold tracking-[0.16em] text-white/45 uppercase">
          Category
        </legend>
        <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto pr-1">
          {sortedCategories.map((category) => {
            const checked = filters.categories.includes(category)
            const count = categoryCounts.get(category) ?? 0

            return (
              <label
                key={category}
                htmlFor={`${idPrefix}-category-${category}`}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-white/65 transition-colors hover:text-white"
              >
                <input
                  id={`${idPrefix}-category-${category}`}
                  type="checkbox"
                  name="category"
                  value={category}
                  defaultChecked={checked}
                  className="size-4 rounded border-white/20 bg-white/5 accent-[#FF8A00]"
                />
                <span className="flex-1">{category}</span>
                <span className="text-xs text-white/30">{count}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="h-px bg-white/10" />

      <div>
        <label
          htmlFor={`${idPrefix}-location`}
          className="text-xs font-semibold tracking-[0.16em] text-white/45 uppercase"
        >
          Location
        </label>
        <input
          id={`${idPrefix}-location`}
          name="location"
          defaultValue={filters.location}
          list={`${idPrefix}-location-options`}
          placeholder="City, country, or remote"
          className="mt-3 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-white/30 focus-visible:border-[#FFA14A] focus-visible:ring-3 focus-visible:ring-[#FFA14A]/20 focus-visible:outline-none"
        />
        <datalist id={`${idPrefix}-location-options`}>
          {facets.locations.map((location) => (
            <option key={location.value} value={location.value} />
          ))}
        </datalist>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-min-salary`}
          className="text-xs font-semibold tracking-[0.16em] text-white/45 uppercase"
        >
          Minimum salary
        </label>
        <select
          id={`${idPrefix}-min-salary`}
          name="minSalary"
          defaultValue={filters.minSalary ? String(filters.minSalary) : ""}
          className="mt-3 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white focus-visible:border-[#FFA14A] focus-visible:ring-3 focus-visible:ring-[#FFA14A]/20 focus-visible:outline-none"
        >
          <option value="" className="bg-[#0b0b16]">
            Any salary
          </option>
          {JOB_MIN_SALARY_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-[#0b0b16]"
            >
              {option.label}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-[11px] leading-4 text-white/30">
          Compared against the top of each role&apos;s salary range.
        </p>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-posted-within`}
          className="text-xs font-semibold tracking-[0.16em] text-white/45 uppercase"
        >
          Date posted
        </label>
        <select
          id={`${idPrefix}-posted-within`}
          name="postedWithin"
          defaultValue={filters.postedWithin ? String(filters.postedWithin) : ""}
          className="mt-3 h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white focus-visible:border-[#FFA14A] focus-visible:ring-3 focus-visible:ring-[#FFA14A]/20 focus-visible:outline-none"
        >
          <option value="" className="bg-[#0b0b16]">
            Any time
          </option>
          {JOB_POSTED_WITHIN_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-[#0b0b16]"
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <label
        htmlFor={`${idPrefix}-remote`}
        className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition-colors hover:bg-white/[0.06]"
      >
        <input
          id={`${idPrefix}-remote`}
          type="checkbox"
          name="remote"
          value="true"
          defaultChecked={filters.remoteOnly}
          className="mt-0.5 size-4 rounded border-white/20 bg-white/5 accent-[#FF8A00]"
        />
        <span className="grid gap-0.5">
          <span className="text-sm font-medium text-white/80">
            Remote roles only
          </span>
          <span className="text-xs leading-5 text-white/40">
            {facets.remoteCount} remote{" "}
            {facets.remoteCount === 1 ? "role" : "roles"} available
          </span>
        </span>
      </label>
    </div>
  )
}
