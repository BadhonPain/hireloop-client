import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BriefcaseBusiness,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import ctaBg from "@/app/images/cta-bg.png"
import globe from "@/app/images/globe.png"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const popularSearches = [
  "Product designer",
  "Frontend developer",
  "Data analyst",
  "Remote",
]

const stats = [
  { value: "12k+", label: "open roles" },
  { value: "3.4k", label: "hiring teams" },
  { value: "94%", label: "match success" },
]

export function HomeBanner() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-5rem)] items-center overflow-hidden bg-[#05050b] text-white">
      <Image
        src={ctaBg}
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover opacity-60"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,5,11,0.98)_0%,rgba(5,5,11,0.9)_48%,rgba(5,5,11,0.35)_100%)]" />
      <div className="pointer-events-none absolute -top-48 right-0 -z-10 size-[36rem] rounded-full bg-[#5C52FD]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-56 left-1/4 -z-10 size-[30rem] rounded-full bg-[#FF8000]/10 blur-3xl" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <Badge
            variant="outline"
            className="h-auto gap-2 rounded-full border-white/15 bg-white/5 px-3 py-1.5 text-[10px] tracking-[0.18em] text-white/80 uppercase backdrop-blur"
          >
            <Sparkles className="size-3.5 text-[#FFA14A]" aria-hidden="true" />
            Now hiring · 12,480 open roles
          </Badge>

          <h1 className="mt-6 text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-6xl">
            Find work that{" "}
            <span className="text-[#FFA14A]">works for you.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
            Hireloop brings ambitious people and forward-thinking teams
            together. Search hand-picked roles, get matched with the right
            people, and take your next step with confidence.
          </p>

          <form
            action="/jobs"
            className="mt-8 rounded-2xl border border-white/15 bg-white/[0.06] p-2 shadow-2xl shadow-black/30 backdrop-blur-xl sm:flex sm:items-center sm:gap-1"
          >
            <div className="relative min-w-0 flex-1">
              <label htmlFor="job-search" className="sr-only">
                Job title or keyword
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40"
                aria-hidden="true"
              />
              <Input
                id="job-search"
                name="q"
                placeholder="Job title or keyword"
                className="h-11 border-0 bg-transparent pl-10 text-white placeholder:text-white/40 focus-visible:ring-0 md:h-11"
              />
            </div>

            <div className="my-2 h-px w-full bg-white/10 sm:mx-1 sm:my-0 sm:h-8 sm:w-px" />

            <div className="relative min-w-0 sm:w-48">
              <label htmlFor="job-location" className="sr-only">
                Location
              </label>
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40"
                aria-hidden="true"
              />
              <Input
                id="job-location"
                name="location"
                placeholder="Location"
                className="h-11 border-0 bg-transparent pl-10 text-white placeholder:text-white/40 focus-visible:ring-0 md:h-11"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-2 h-11 w-full gap-2 rounded-xl bg-[#FF8A00] px-5 text-[#160d02] hover:bg-[#ffa02b] sm:mt-0 sm:w-auto"
            >
              Search jobs
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/45">
            <span>Popular:</span>
            {popularSearches.map((term) => (
              <Link
                key={term}
                href={`/jobs?q=${encodeURIComponent(term)}`}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/65 transition-colors hover:border-white/20 hover:text-white"
              >
                {term}
              </Link>
            ))}
          </div>

          <dl className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/10 pt-6">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="text-xl font-semibold text-white">
                  {stat.value}
                </dd>
                <dd className="text-xs text-white/45">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/40 backdrop-blur-sm sm:aspect-square lg:aspect-[5/6]">
            <Image
              src={globe}
              alt=""
              fill
              loading="eager"
              sizes="(min-width: 1024px) 45vw, (min-width: 640px) 80vw, 100vw"
              className="scale-110 object-contain"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,#05050b_100%)]" />

            <div className="absolute top-4 left-4 rounded-2xl border border-white/15 bg-[#0b0b16]/85 px-4 py-3 backdrop-blur-md">
              <p className="text-[10px] tracking-[0.18em] text-white/45 uppercase">
                New this week
              </p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                <BriefcaseBusiness
                  className="size-4 text-[#FFA14A]"
                  aria-hidden="true"
                />
                2,480 roles
              </p>
            </div>

            <div className="absolute right-4 bottom-4 hidden items-center gap-3 rounded-2xl border border-white/15 bg-[#0b0b16]/85 px-4 py-3 backdrop-blur-md sm:flex">
              <span className="flex size-9 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium">Verified companies</p>
                <p className="text-xs text-white/45">Every role is reviewed</p>
              </div>
            </div>

            <div className="absolute bottom-4 left-4 hidden rounded-full border border-white/15 bg-[#0b0b16]/85 px-3 py-2 text-xs text-white/70 backdrop-blur-md sm:block">
              <span className="mr-1 inline-flex size-1.5 rounded-full bg-[#FFA14A]" />{" "}
              94% match success
            </div>
          </div>

          <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#0b0b16] px-3 py-2 text-xs whitespace-nowrap text-white/60 shadow-lg shadow-black/30 sm:left-10 sm:translate-x-0">
            <span className="inline-flex size-1.5 rounded-full bg-emerald-400" />
            Trusted by 3,400+ teams
          </div>
        </div>
      </div>
    </section>
  )
}
