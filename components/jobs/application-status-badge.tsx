import { Badge } from "@/components/ui/badge"
import {
  applicationStatusLabels,
  type ApplicationStatus,
} from "@/lib/jobs"
import { cn } from "@/lib/utils"

const statusStyles: Record<ApplicationStatus, string> = {
  applied:
    "border-sky-400/30 bg-sky-400/10 text-sky-700 dark:text-sky-300",
  "under-review":
    "border-amber-400/30 bg-amber-400/10 text-amber-700 dark:text-amber-300",
  shortlisted:
    "border-violet-400/30 bg-violet-400/10 text-violet-700 dark:text-violet-300",
  rejected:
    "border-red-400/30 bg-red-400/10 text-red-700 dark:text-red-300",
  offered:
    "border-emerald-400/30 bg-emerald-400/10 text-emerald-700 dark:text-emerald-300",
}

export function ApplicationStatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn("h-6 shrink-0", statusStyles[status], className)}
    >
      {applicationStatusLabels[status]}
    </Badge>
  )
}
