import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react"

import ctaBg from "@/app/images/cta-bg.png"
import globe from "@/app/images/globe.png"
import logo from "@/app/images/logo.png"
import { Badge } from "@/components/ui/badge"

const benefits = [
  "Hand-picked roles from vetted teams",
  "One profile, better matches",
  "Apply with confidence, not guesswork",
]

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative isolate min-h-[calc(100svh-5rem)] overflow-hidden bg-[#05050b] text-white">
      <Image
        src={ctaBg}
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover opacity-70"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,5,11,0.98)_0%,rgba(5,5,11,0.9)_52%,rgba(5,5,11,0.68)_100%)]" />
      <div className="pointer-events-none absolute -top-44 right-0 -z-10 size-[34rem] rounded-full bg-[#5C52FD]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-56 left-1/4 -z-10 size-[28rem] rounded-full bg-[#FF8000]/10 blur-3xl" />

      <div className="mx-auto grid min-h-[calc(100svh-5rem)] w-full max-w-7xl lg:grid-cols-2">
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 px-10 py-12 lg:flex xl:px-14">
          <div className="relative z-10 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center">
              <Image
                src={logo}
                alt="Hireloop"
                className="h-10 w-auto"
                loading="eager"
              />
            </Link>
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white/80 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back home
            </Link>
          </div>

          <div className="relative z-10 max-w-md py-10">
            <Badge
              variant="outline"
              className="h-auto gap-2 rounded-full border-white/15 bg-white/5 px-3 py-1.5 text-[10px] tracking-[0.18em] text-white/80 uppercase backdrop-blur"
            >
              <Sparkles
                className="size-3.5 text-[#FFA14A]"
                aria-hidden="true"
              />
              Your next move starts here
            </Badge>
            <h2 className="mt-6 text-4xl font-semibold tracking-[-0.035em] text-balance xl:text-5xl">
              Good work starts with a{" "}
              <span className="text-[#FFA14A]">good match.</span>
            </h2>
            <p className="mt-4 text-base leading-7 text-white/60">
              Join thousands of people finding roles that fit their skills,
              pace, and ambition.
            </p>
            <ul className="mt-8 space-y-3">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-center gap-3 text-sm text-white/70"
                >
                  <CheckCircle2
                    className="size-4 shrink-0 text-[#FFA14A]"
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative -mx-10 -mb-12 h-60 xl:-mx-14">
            <Image
              src={globe}
              alt=""
              fill
              sizes="50vw"
              className="object-contain object-bottom opacity-75"
            />
          </div>
        </aside>

        <div className="flex items-center justify-center px-4 py-12 sm:px-8 lg:px-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </main>
  )
}
