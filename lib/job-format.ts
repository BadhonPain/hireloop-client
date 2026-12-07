import type { JobLocation, JobSalary } from "@/lib/jobs"

const currencyFormatters = new Map<string, Intl.NumberFormat>()
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function getCurrencyFormatter(currency: string) {
  const cached = currencyFormatters.get(currency)

  if (cached) {
    return cached
  }

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  })

  currencyFormatters.set(currency, formatter)

  return formatter
}

export function formatJobSalary(
  salary: JobSalary | null,
  fallback = "Salary not disclosed"
) {
  if (!salary) {
    return fallback
  }

  const formatter = getCurrencyFormatter(salary.currency)

  if (salary.min !== null && salary.max !== null) {
    return `${formatter.format(salary.min)} – ${formatter.format(salary.max)}`
  }

  if (salary.min !== null) {
    return `From ${formatter.format(salary.min)}`
  }

  if (salary.max !== null) {
    return `Up to ${formatter.format(salary.max)}`
  }

  return fallback
}

export function formatJobLocation(
  location: JobLocation,
  fallback = "Location flexible"
) {
  const parts = [location.city, location.country].filter(Boolean)

  if (location.remote) {
    return parts.length > 0 ? `Remote · ${parts.join(", ")}` : "Remote"
  }

  return parts.join(", ") || fallback
}

export function formatJobDate(value: string | null) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date)
}

export function formatRelativeTime(value: string | null) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  const diff = Date.now() - date.getTime()

  if (diff <= 0) {
    return "Just now"
  }

  const minutes = Math.floor(diff / (60 * 1000))

  if (minutes < 1) {
    return "Just now"
  }

  if (minutes < 60) {
    return `${minutes} min ago`
  }

  const hours = Math.floor(minutes / 60)

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`
  }

  const days = Math.floor(hours / 24)

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`
  }

  const weeks = Math.floor(days / 7)

  if (weeks < 5) {
    return `${weeks} week${weeks === 1 ? "" : "s"} ago`
  }

  return dateFormatter.format(date)
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return "HL"
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function truncateText(value: string, maxLength = 180) {
  const normalized = value.replace(/\s+/g, " ").trim()

  if (normalized.length <= maxLength) {
    return normalized
  }

  return `${normalized.slice(0, maxLength).trimEnd()}…`
}
