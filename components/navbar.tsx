"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, Menu, X } from "lucide-react"
import { toast } from "sonner"

import ctaBg from "@/app/images/cta-bg.png"
import globe from "@/app/images/globe.png"
import logo from "@/app/images/logo.png"
import { consumePendingAuthToast } from "@/components/auth/auth-toast"
import { UserAvatar } from "@/components/user-avatar"
import { authClient } from "@/lib/auth-client"

const navLinks = [
  { label: "Find jobs", href: "/jobs" },
  { label: "Companies", href: "/companies" },
  { label: "How it works", href: "/how-it-works" },
  { label: "About us", href: "/about" },
]

function LanguageButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Change language"
      className={`inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 ${className}`}
    >
      <span className="relative size-5 shrink-0 overflow-hidden rounded-full bg-white/10">
        <Image src={globe} alt="" fill sizes="20px" className="object-cover" />
      </span>
      EN
      <ChevronDown className="size-3.5 text-white/60" aria-hidden="true" />
    </button>
  )
}

function CtaLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/get-started"
      className={`relative isolate inline-flex h-10 items-center justify-center overflow-hidden rounded-full px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition-transform hover:-translate-y-0.5 ${className}`}
    >
      <Image
        src={ctaBg}
        alt=""
        fill
        sizes="160px"
        className="-z-20 object-cover"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-blue-600/70"
      />
      Post a job
    </Link>
  )
}

export function Navbar() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    if (isPending || !session) {
      return
    }

    const pendingToast = consumePendingAuthToast()

    if (pendingToast === "sign-up") {
      const firstName = session.user.name?.trim().split(/\s+/)[0]

      toast.success("Account created", {
        description: firstName
          ? `Welcome to Hireloop, ${firstName}. Your account is ready.`
          : "Welcome to Hireloop. Your account is ready.",
      })
    } else if (pendingToast === "sign-in") {
      toast.success("Welcome back", {
        description: `You're signed in as ${session.user.email}.`,
      })
    }
  }, [isPending, session])

  async function handleSignOut() {
    if (signingOut) {
      return
    }

    setSigningOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        toast.error("Couldn't sign you out", {
          description: error.message || "Please try again in a moment.",
        })
        return
      }

      toast.success("Signed out", {
        description: "You've been safely signed out. See you soon.",
      })

      setMenuOpen(false)
      router.replace("/")
      router.refresh()
    } catch {
      toast.error("Couldn't sign you out", {
        description: "Please check your connection and try again.",
      })
    } finally {
      setSigningOut(false)
    }
  }

  const displayName = session?.user.name || session?.user.email

  const authControls = (
    <>
      {isPending ? (
        <span
          aria-hidden="true"
          className="size-9 animate-pulse rounded-full bg-white/10"
        />
      ) : session ? (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span title={session.user.email}>
              <UserAvatar
                name={session.user.name}
                email={session.user.email}
                image={session.user.image}
              />
            </span>
            <span className="hidden max-w-[9rem] truncate text-sm font-medium text-white/70 xl:inline">
              {displayName}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="text-sm font-medium text-white/70 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      ) : (
        <Link
          href="/sign-in"
          className="text-sm font-medium text-white/70 transition-colors hover:text-white"
        >
          Sign in
        </Link>
      )}
    </>
  )

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#05050b]/95 text-white backdrop-blur supports-[backdrop-filter]:bg-[#05050b]/80">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center"
          onClick={() => setMenuOpen(false)}
        >
          <Image src={logo} alt="Hireloop" preload className="h-10 w-auto" />
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-full px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageButton />
          {authControls}
          <CtaLink />
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10 md:hidden"
        >
          {menuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-white/10 bg-[#05050b] px-4 pt-2 pb-5 md:hidden"
        >
          <ul className="flex flex-col">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center gap-3 border-t border-white/10 pt-4">
            <LanguageButton />
            {authControls}
            <CtaLink className="ml-auto" />
          </div>
        </div>
      )}
    </header>
  )
}
