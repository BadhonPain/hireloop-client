import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { jobSearchHref, type JobSearchFilters } from "@/lib/job-search"
import { cn } from "@/lib/utils"

function getPageList(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b)

  return sorted.flatMap((page, index) => {
    const previous = sorted[index - 1]

    if (previous !== undefined && page - previous > 1) {
      return ["ellipsis" as const, page]
    }

    return [page]
  })
}

export function JobPagination({
  filters,
  page,
  totalPages,
}: {
  filters: JobSearchFilters
  page: number
  totalPages: number
}) {
  if (totalPages <= 1) {
    return null
  }

  const pages = getPageList(page, totalPages)
  const previousHref = jobSearchHref({ ...filters, page: page - 1 })
  const nextHref = jobSearchHref({ ...filters, page: page + 1 })

  return (
    <nav
      aria-label="Job results pages"
      className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row"
    >
      <Link
        href={previousHref}
        aria-disabled={page <= 1}
        tabIndex={page <= 1 ? -1 : undefined}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 px-3 text-sm text-white/65 transition-colors hover:bg-white/10 hover:text-white",
          page <= 1 && "pointer-events-none opacity-40"
        )}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Previous
      </Link>

      <div className="flex items-center gap-1">
        {pages.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="grid size-9 place-items-center text-sm text-white/30"
            >
              …
            </span>
          ) : (
            <Link
              key={item}
              href={jobSearchHref({ ...filters, page: item })}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                "grid size-9 place-items-center rounded-xl text-sm transition-colors",
                item === page
                  ? "bg-[#FFA14A] font-semibold text-[#221407]"
                  : "text-white/55 hover:bg-white/10 hover:text-white"
              )}
            >
              {item}
            </Link>
          )
        )}
      </div>

      <Link
        href={nextHref}
        aria-disabled={page >= totalPages}
        tabIndex={page >= totalPages ? -1 : undefined}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 px-3 text-sm text-white/65 transition-colors hover:bg-white/10 hover:text-white",
          page >= totalPages && "pointer-events-none opacity-40"
        )}
      >
        Next
        <ChevronRight className="size-4" aria-hidden="true" />
      </Link>
    </nav>
  )
}
