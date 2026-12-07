"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArrowUpDown } from "lucide-react"

import { Select } from "@/components/ui/select"
import { JOB_SORT_VALUES, jobSortLabels, type JobSort } from "@/lib/jobs"

export function JobSortSelect({ value }: { value: JobSort }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString())
    const nextSort = event.target.value

    if (nextSort === "newest") {
      params.delete("sort")
    } else {
      params.set("sort", nextSort)
    }

    params.delete("page")

    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }

  return (
    <label className="flex h-9 items-center gap-2 rounded-xl border border-white/15 bg-white/5 pr-1 pl-3 text-sm text-white/60">
      <ArrowUpDown className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">Sort jobs</span>
      <Select
        value={value}
        onChange={handleChange}
        className="h-8 border-0 bg-transparent pr-7 text-sm text-white focus-visible:ring-0 dark:bg-transparent"
      >
        {JOB_SORT_VALUES.map((sort) => (
          <option key={sort} value={sort} className="bg-[#0b0b16]">
            {jobSortLabels[sort]}
          </option>
        ))}
      </Select>
    </label>
  )
}
