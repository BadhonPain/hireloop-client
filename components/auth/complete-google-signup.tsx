"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CircleAlert, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { FormStatus } from "@/components/auth/form-status"
import {
  clearPendingAuthToast,
  readPendingAuthToast,
} from "@/components/auth/auth-toast"
import { authClient } from "@/lib/auth-client"
import {
  isSignUpRole,
  isUserRole,
  roleLabels,
  type UserRole,
} from "@/lib/roles"

function getFirstName(name?: string | null) {
  return name?.trim().split(/\s+/)[0]
}

export function CompleteGoogleSignUp() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [role, setRole] = useState<UserRole | null>(null)
  const [error, setError] = useState<string | null>(null)
  const started = useRef(false)

  useEffect(() => {
    if (isPending || started.current) {
      return
    }

    started.current = true

    const pending = readPendingAuthToast()
    const pendingRole = pending?.role ?? null

    setRole(pendingRole)

    if (!pendingRole) {
      router.replace("/")
      return
    }

    if (!session) {
      return
    }

    const currentRole = isUserRole(session.user.role) ? session.user.role : null

    // An existing account may pass through here if OAuth links it instead of
    // creating a new user. Never downgrade a role that was already assigned.
    if (currentRole && currentRole !== "seeker") {
      clearPendingAuthToast()

      toast.success("Welcome back", {
        description: `You're signed in as ${session.user.email} · ${roleLabels[currentRole]}.`,
      })

      router.replace("/")
      router.refresh()
      return
    }

    // Admin accounts are provisioned by Hireloop and can never be created by a
    // public OAuth sign-up.
    if (!isSignUpRole(pendingRole)) {
      clearPendingAuthToast()

      toast.error("Admin access required", {
        description:
          "This account doesn't have an admin role yet. Admin access must be provisioned by Hireloop.",
      })

      void authClient.signOut().finally(() => {
        router.replace("/sign-up")
        router.refresh()
      })
      return
    }

    if (currentRole === pendingRole) {
      clearPendingAuthToast()

      const firstName = getFirstName(session.user.name)
      const roleLabel = roleLabels[pendingRole].toLowerCase()

      toast.success("Account created", {
        description: firstName
          ? `Welcome to Hireloop, ${firstName}. Your ${roleLabel} account is ready.`
          : `Welcome to Hireloop. Your ${roleLabel} account is ready.`,
      })

      router.replace("/")
      router.refresh()
      return
    }

    authClient
      .updateUser({ role: pendingRole })
      .then(({ error: updateError }) => {
        if (updateError) {
          setError(
            updateError.message ||
              "We couldn't finish setting up your account. Please try again."
          )
          toast.error("Couldn't finish your account setup", {
            description:
              "Your Google sign-in worked, but we couldn't save your role. Please try again.",
          })
          return
        }

        clearPendingAuthToast()

        const firstName = getFirstName(session.user.name)
        const roleLabel = roleLabels[pendingRole].toLowerCase()

        toast.success("Account created", {
          description: firstName
            ? `Welcome to Hireloop, ${firstName}. Your ${roleLabel} account is ready.`
            : `Welcome to Hireloop. Your ${roleLabel} account is ready.`,
        })

        router.replace("/")
        router.refresh()
      })
      .catch(() => {
        setError(
          "We couldn't finish setting up your account. Please check your connection and try again."
        )
        toast.error("Couldn't finish your account setup", {
          description:
            "Your Google sign-in worked, but we couldn't save your role. Please try again.",
        })
      })
  }, [isPending, router, session])

  const roleLabel = role ? roleLabels[role].toLowerCase() : null
  const displayError =
    error ??
    (!isPending && !session && role
      ? "We couldn't find your new session. Please sign in with Google again."
      : null)

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/[0.05] p-8 text-center shadow-2xl shadow-black/40 backdrop-blur-xl">
      <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#FF8A00]/10 ring-1 ring-[#FF8A00]/25">
        {displayError ? (
          <CircleAlert className="size-6 text-red-300" aria-hidden="true" />
        ) : (
          <Loader2
            className="size-6 animate-spin text-[#FFA14A]"
            aria-hidden="true"
          />
        )}
      </div>

      <p className="mt-6 text-[10px] font-medium tracking-[0.18em] text-[#FFA14A] uppercase">
        One last step
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
        {displayError ? "Account setup paused" : "Finishing your account"}
      </h1>
      <p className="mt-2 text-sm leading-6 text-white/50">
        {displayError
          ? "Your Google account is connected, but we still need to finish setting it up."
          : roleLabel
            ? `Setting up your ${roleLabel} profile and bringing everything together.`
            : "Bringing everything together."}
      </p>

      {displayError && (
        <div className="mt-6 space-y-4 text-left">
          <FormStatus type="error" message={displayError} />
          <Link
            href="/sign-up"
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#FF8A00] text-sm font-semibold text-[#160d02] transition-colors hover:bg-[#ffa02b]"
          >
            Back to sign up
          </Link>
        </div>
      )}
    </div>
  )
}
