"use client"

import { useId } from "react"
import { Briefcase, Search, ShieldCheck } from "lucide-react"

import { roleDescriptions, roleLabels, type UserRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

const roleIcons = {
  seeker: Search,
  recruiter: Briefcase,
  admin: ShieldCheck,
} satisfies Record<UserRole, typeof Search>

type RoleSelectorProps = {
  value: UserRole
  onChange: (role: UserRole) => void
  roles: readonly UserRole[]
  label?: string
  variant?: "cards" | "compact"
  disabled?: boolean
}

export function RoleSelector({
  value,
  onChange,
  roles,
  label = "I'm joining as",
  variant = "cards",
  disabled = false,
}: RoleSelectorProps) {
  const groupId = useId()

  return (
    <fieldset className="space-y-2.5" disabled={disabled}>
      <legend className="text-sm font-medium text-white/80">{label}</legend>

      <div
        className={cn(
          "grid gap-2",
          variant === "compact"
            ? "grid-cols-3 rounded-xl border border-white/10 bg-white/5 p-1"
            : "sm:grid-cols-2"
        )}
      >
        {roles.map((role) => {
          const selected = value === role
          const Icon = roleIcons[role]

          return (
            <label
              key={role}
              htmlFor={`${groupId}-${role}`}
              className={cn(
                "relative cursor-pointer transition-colors peer-focus-visible:outline-none",
                variant === "compact"
                  ? cn(
                      "flex items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold",
                      selected
                        ? "bg-[#FF8A00] text-[#160d02] shadow-sm"
                        : "text-white/55 hover:bg-white/5 hover:text-white"
                    )
                  : cn(
                      "flex items-center gap-3 rounded-xl border p-3",
                      selected
                        ? "border-[#FF8A00]/70 bg-[#FF8A00]/10 shadow-[0_0_0_1px_rgba(255,138,0,0.15)]"
                        : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]",
                      disabled && "cursor-not-allowed opacity-60"
                    )
              )}
            >
              <input
                id={`${groupId}-${role}`}
                type="radio"
                name={groupId}
                value={role}
                checked={selected}
                onChange={() => onChange(role)}
                disabled={disabled}
                className="peer sr-only"
              />

              {variant === "compact" ? (
                <>
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{roleLabels[role]}</span>
                </>
              ) : (
                <>
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-lg ring-1 transition-colors",
                      selected
                        ? "bg-[#FF8A00]/15 text-[#FFB15C] ring-[#FF8A00]/30"
                        : "bg-white/5 text-white/45 ring-white/10"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>

                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block text-sm font-semibold",
                        selected ? "text-white" : "text-white/80"
                      )}
                    >
                      {roleLabels[role]}
                    </span>
                    <span className="mt-0.5 block text-xs leading-4 text-white/40">
                      {roleDescriptions[role]}
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className={cn(
                      "ml-auto grid size-4 shrink-0 place-items-center rounded-full border transition-colors",
                      selected
                        ? "border-[#FF8A00] bg-[#FF8A00]"
                        : "border-white/20"
                    )}
                  >
                    {selected && (
                      <span className="size-1.5 rounded-full bg-[#160d02]" />
                    )}
                  </span>
                </>
              )}

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] peer-focus-visible:ring-2 peer-focus-visible:ring-[#FFA14A]/60 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#05050b]"
              />
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
