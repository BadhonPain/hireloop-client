"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronDown, Menu, X } from "lucide-react"

import ctaBg from "@/app/images/cta-bg.png"
import globe from "@/app/images/globe.png"
import logo from "@/app/images/logo.png"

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
  const [menuOpen, setMenuOpen] = useState(false)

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
          <Link
            href="/sign-in"
            className="text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            Sign in
          </Link>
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
            <Link
              href="/sign-in"
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium text-white/70 transition-colors hover:text-white"
            >
              Sign in
            </Link>
            <CtaLink className="ml-auto" />
          </div>
        </div>
      )}
    </header>
  )
}
