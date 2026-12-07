import {
  JOB_CATEGORIES,
  JOB_SORT_VALUES,
  JOB_TYPE_VALUES,
  type JobSort,
  type JobType,
} from "@/lib/jobs"

export const JOBS_PAGE_SIZE = 9

export const JOB_POSTED_WITHIN_OPTIONS = [
  { value: 1, label: "Past 24 hours" },
  { value: 3, label: "Past 3 days" },
  { value: 7, label: "Past week" },
  { value: 30, label: "Past month" },
] as const

export const JOB_MIN_SALARY_OPTIONS = [
  { value: 20000, label: "$20,000+" },
  { value: 40000, label: "$40,000+" },
  { value: 60000, label: "$60,000+" },
  { value: 80000, label: "$80,000+" },
  { value: 100000, label: "$100,000+" },
  { value: 150000, label: "$150,000+" },
] as const

export type JobSearchFilters = {
  q: string
  location: string
  types: JobType[]
  categories: string[]
  remoteOnly: boolean
  minSalary: number | null
  postedWithin: number | null
  sort: JobSort
  page: number
}

export const defaultJobSearchFilters: JobSearchFilters = {
  q: "",
  location: "",
  types: [],
  categories: [],
  remoteOnly: false,
  minSalary: null,
  postedWithin: null,
  sort: "newest",
  page: 1,
}

type RawSearchParams = Record<string, string | string[] | undefined>

function firstValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? ""
  }

  return value ?? ""
}

function listValues(value: string | string[] | undefined) {
  const values = Array.isArray(value) ? value : [value]

  return [
    ...new Set(
      values
        .flatMap((item) => (typeof item === "string" ? item.split(",") : []))
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ]
}

function positiveNumber(value: string | string[] | undefined) {
  const raw = firstValue(value)

  if (!raw) {
    return null
  }

  const parsed = Number(raw)

  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

function isJobType(value: string): value is JobType {
  return (JOB_TYPE_VALUES as readonly string[]).includes(value)
}

function isJobSort(value: string): value is JobSort {
  return (JOB_SORT_VALUES as readonly string[]).includes(value)
}

export function parseJobSearchParams(
  params: RawSearchParams
): JobSearchFilters {
  const types = listValues(params.type).filter(isJobType)
  const categories = listValues(params.category).filter((category) =>
    (JOB_CATEGORIES as readonly string[]).includes(category)
  )
  const minSalary = positiveNumber(params.minSalary)
  const postedWithinRaw = positiveNumber(params.postedWithin)
  const postedWithin = JOB_POSTED_WITHIN_OPTIONS.some(
    (option) => option.value === postedWithinRaw
  )
    ? postedWithinRaw
    : null
  const sortRaw = firstValue(params.sort)
  const remoteRaw = firstValue(params.remote).toLowerCase()

  return {
    q: firstValue(params.q).slice(0, 120),
    location: firstValue(params.location).slice(0, 120),
    types,
    categories,
    remoteOnly: ["true", "1", "on", "yes"].includes(remoteRaw),
    minSalary,
    postedWithin,
    sort: isJobSort(sortRaw) ? sortRaw : "newest",
    page: Math.max(1, Math.floor(positiveNumber(params.page) ?? 1)),
  }
}

export function buildJobSearchParams(filters: JobSearchFilters) {
  const params = new URLSearchParams()

  if (filters.q) {
    params.set("q", filters.q)
  }

  if (filters.location) {
    params.set("location", filters.location)
  }

  for (const type of filters.types) {
    params.append("type", type)
  }

  for (const category of filters.categories) {
    params.append("category", category)
  }

  if (filters.remoteOnly) {
    params.set("remote", "true")
  }

  if (filters.minSalary) {
    params.set("minSalary", String(filters.minSalary))
  }

  if (filters.postedWithin) {
    params.set("postedWithin", String(filters.postedWithin))
  }

  if (filters.sort !== "newest") {
    params.set("sort", filters.sort)
  }

  if (filters.page > 1) {
    params.set("page", String(filters.page))
  }

  return params
}

export function jobSearchHref(
  filters: JobSearchFilters,
  pathname = "/jobs"
) {
  const query = buildJobSearchParams(filters).toString()

  return query ? `${pathname}?${query}` : pathname
}

export function countActiveJobSearchFilters(filters: JobSearchFilters) {
  let count = 0

  if (filters.q) count += 1
  if (filters.location) count += 1
  if (filters.remoteOnly) count += 1
  if (filters.minSalary) count += 1
  if (filters.postedWithin) count += 1

  count += filters.types.length
  count += filters.categories.length

  return count
}

export function hasActiveJobSearchFilters(filters: JobSearchFilters) {
  return countActiveJobSearchFilters(filters) > 0
}
