import { getInitials } from "@/lib/job-format"
import { cn } from "@/lib/utils"

const sizeClasses = {
  sm: "size-10 text-xs",
  md: "size-12 text-sm",
  lg: "size-16 text-lg",
} as const

export function CompanyLogo({
  name,
  logo,
  size = "md",
  className,
}: {
  name: string
  logo?: string | null
  size?: keyof typeof sizeClasses
  className?: string
}) {
  if (logo) {
    return (
      <span
        className={cn(
          "relative shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/5",
          sizeClasses[size],
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo}
          alt={`${name} logo`}
          loading="lazy"
          className="size-full object-cover"
        />
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-[#5C52FD]/35 via-[#5C52FD]/10 to-[#FFA14A]/25 font-semibold tracking-wide text-white/85",
        sizeClasses[size],
        className
      )}
    >
      {getInitials(name)}
    </span>
  )
}
