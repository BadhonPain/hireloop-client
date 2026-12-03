import Image from "next/image"
import Link from "next/link"

import logo from "@/app/images/logo.png"
import { AuthTabs } from "@/components/auth/auth-tabs"

type AuthCardProps = {
  active: "sign-in" | "sign-up"
  eyebrow: string
  title: string
  description: string
  footer: React.ReactNode
  children: React.ReactNode
}

export function AuthCard({
  active,
  eyebrow,
  title,
  description,
  footer,
  children,
}: AuthCardProps) {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/[0.05] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
      <Link href="/" className="mb-8 flex items-center lg:hidden">
        <Image
          src={logo}
          alt="Hireloop"
          className="h-9 w-auto"
          loading="eager"
        />
      </Link>

      <AuthTabs active={active} />

      <div className="mt-8">
        <p className="text-[10px] font-medium tracking-[0.18em] text-[#FFA14A] uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/50">{description}</p>
      </div>

      <div className="mt-8">{children}</div>

      <div className="mt-6 text-center text-sm text-white/45">{footer}</div>
    </div>
  )
}
