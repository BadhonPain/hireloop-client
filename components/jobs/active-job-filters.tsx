import Link from "next/link"
import { X } from "lucide-react"

import { jobTypeLabels } from "@/lib/jobs"
import {
  JOB_MIN_SALARY_OPTIONS,
  JOB_POSTED_WITHIN_OPTIONS,
  jobSearchHref,
  type JobSearchFilters,
} from "@/lib/job-search"

type FilterChip = {
  key: string
  label: string
  href: string
}

export function ActiveJobFilters({
  filters,
}: {
  filters: JobSearchFilters
}) {
  const chips: FilterChip[] = []

  if (filters.q) {
    chips.push({
      key: "q",
      label: `“${filters.q}”`,
      href: jobSearchHref({ ...filters, q: "", page: 1 }),
    })
  }

  if (filters.location) {
    chips.push({
      key: "location",
      label: filters.location,
      href: jobSearchHref({ ...filters, location: "", page: 1 }),
    })
  }

  for (const type of filters.types) {
    chips.push({
      key: `type-${type}`,
      label: jobTypeLabels[type],
      href: jobSearchHref({
        ...filters,
        types: filters.types.filter((item) => item !== type),
        page: 1,
      }),
    })
  }

  for (const category of filters.categories) {
    chips.push({
      key: `category-${category}`,
      label: category,
      href: jobSearchHref({
        ...filters,
        categories: filters.categories.filter((item) => item !== category),
        page: 1,
      }),
    })
  }

  if (filters.remoteOnly) {
    chips.push({
      key: "remote",
      label: "Remote only",
      href: jobSearchHref({ ...filters, remoteOnly: false, page: 1 }),
    })
  }

  if (filters.minSalary) {
    const salaryOption = JOB_MIN_SALARY_OPTIONS.find(
      (option) => option.value === filters.minSalary
    )

    chips.push({
      key: "minSalary",
      label: salaryOption?.label ?? `$${filters.minSalary.toLocaleString()}+`,
      href: jobSearchHref({ ...filters, minSalary: null, page: 1 }),
    })
  }

  if (filters.postedWithin) {
    const postedOption = JOB_POSTED_WITHIN_OPTIONS.find(
      (option) => option.value === filters.postedWithin
    )

    chips.push({
      key: "postedWithin",
      label: postedOption?.label ?? `Past ${filters.postedWithin} days`,
      href: jobSearchHref({ ...filters, postedWithin: null, page: 1 }),
    })
  }

  if (chips.length === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-white/35">Active filters:</span>
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          scroll={false}
          className="group inline-flex h-7 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 pr-2 pl-3 text-xs text-white/65 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
        >
          {chip.label}
          <X
            className="size-3 text-white/35 transition-colors group-hover:text-white"
            aria-hidden="true"
          />
        </Link>
      ))}
      <Link
        href="/jobs"
        className="text-xs font-medium text-[#FFB15C] transition-colors hover:text-[#ffc78a]"
      >
        Clear all
      </Link>
    </div>
  )
}
