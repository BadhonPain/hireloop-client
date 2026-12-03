import Link from "next/link"

import { cn } from "@/lib/utils"

type AuthTabsProps = {
  active: "sign-in" | "sign-up"
}

export function AuthTabs({ active }: AuthTabsProps) {
  return (
    <div
      className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-white/5 p-1"
      aria-label="Choose an account option"
    >
      <Link
        href="/sign-in"
        aria-current={active === "sign-in" ? "page" : undefined}
        className={cn(
          "rounded-lg px-4 py-2 text-center text-sm font-medium transition-colors",
          active === "sign-in"
            ? "bg-white text-[#05050b] shadow-sm"
            : "text-white/60 hover:text-white"
        )}
      >
        Sign in
      </Link>
      <Link
        href="/sign-up"
        aria-current={active === "sign-up" ? "page" : undefined}
        className={cn(
          "rounded-lg px-4 py-2 text-center text-sm font-medium transition-colors",
          active === "sign-up"
            ? "bg-white text-[#05050b] shadow-sm"
            : "text-white/60 hover:text-white"
        )}
      >
        Create account
      </Link>
    </div>
  )
}
