"use client"

import { usePathname } from "next/navigation"

import { Navbar } from "@/components/navbar"

/**
 * The dashboard has its own sidebar chrome, so the public navbar is hidden
 * there. Everywhere else keeps the marketing/navigation navbar.
 */
export function SiteHeader() {
  const pathname = usePathname()

  if (pathname.startsWith("/dashboard")) {
    return null
  }

  return <Navbar />
}
