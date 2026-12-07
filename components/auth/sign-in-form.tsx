"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Loader2, Mail } from "lucide-react"
import { toast } from "sonner"

import { AuthCard } from "@/components/auth/auth-card"
import { AuthDivider } from "@/components/auth/auth-divider"
import { getAuthErrorMessage } from "@/components/auth/auth-errors"
import { clearPendingAuthToast } from "@/components/auth/auth-toast"
import { FormStatus } from "@/components/auth/form-status"
import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { PasswordInput } from "@/components/auth/password-input"
import { RoleSelector } from "@/components/auth/role-selector"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import {
  isSignUpRole,
  isUserRole,
  roleLabels,
  USER_ROLES,
  type UserRole,
} from "@/lib/roles"

type SignInData = {
  email: string
  password: string
  remember: boolean
  role: UserRole
}

type FormStatusState = {
  type: "success" | "error"
  message: string
}

const initialData: SignInData = {
  email: "",
  password: "",
  remember: false,
  role: "seeker",
}

const fieldClassName =
  "h-11 border-white/15 bg-white/5 pl-10 text-white placeholder:text-white/30 focus-visible:border-[#FFA14A] focus-visible:ring-[#FFA14A]/20 md:h-11"

export function SignInForm({ redirectTo }: { redirectTo?: string } = {}) {
  const router = useRouter()
  const [data, setData] = useState<SignInData>(initialData)
  const [status, setStatus] = useState<FormStatusState | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target

    setStatus(null)
    setData((current) => ({ ...current, [name]: value }))
  }

  function handleRememberChange(checked: boolean) {
    setStatus(null)
    setData((current) => ({ ...current, remember: checked }))
  }

  function handleRoleChange(role: UserRole) {
    setStatus(null)
    setData((current) => ({ ...current, role }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setStatus(null)
    setIsSubmitting(true)
    // Any leftover OAuth intent from an abandoned Google attempt should not
    // apply to this email sign-in.
    clearPendingAuthToast()

    try {
      const { data: result, error } = await authClient.signIn.email({
        email: data.email.trim(),
        password: data.password,
        rememberMe: data.remember,
      })

      if (error) {
        setStatus({
          type: "error",
          message: getAuthErrorMessage(
            error,
            "Unable to sign in. Please check your details and try again."
          ),
        })
        return
      }

      const accountRole = result?.user.role

      if (!isUserRole(accountRole)) {
        if (!isSignUpRole(data.role)) {
          await authClient.signOut()
          setStatus({
            type: "error",
            message:
              "This account has no role assigned yet. Admin access must be provisioned by Hireloop.",
          })
          return
        }

        const { error: updateError } = await authClient.updateUser({
          role: data.role,
        })

        if (updateError) {
          await authClient.signOut()
          setStatus({
            type: "error",
            message:
              "We couldn't finish setting up this account's role. Please try signing in again.",
          })
          return
        }
      } else if (accountRole !== data.role) {
        await authClient.signOut()
        setStatus({
          type: "error",
          message:
            "The selected role doesn't match this account. Try again with the role you registered with.",
        })
        return
      }

      setStatus({
        type: "success",
        message: `Signed in as a ${roleLabels[data.role].toLowerCase()}. Redirecting...`,
      })

      clearPendingAuthToast()

      toast.success("Welcome back", {
        description: `You're signed in as ${result?.user.email ?? data.email.trim()} · ${roleLabels[data.role]}.`,
      })

      router.replace(redirectTo ?? "/")
      router.refresh()
    } catch {
      setStatus({
        type: "error",
        message:
          "Unable to connect to the server. Please check your connection and try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      active="sign-in"
      eyebrow="Welcome back"
      title="Sign in to Hireloop"
      description="Pick up where you left off and keep your next move moving."
      footer={
        <>
          New to Hireloop?{" "}
          <Link
            href="/sign-up"
            className="font-medium text-white underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <RoleSelector
        value={data.role}
        roles={USER_ROLES}
        onChange={handleRoleChange}
        variant="compact"
        label="Signing in as"
        disabled={isSubmitting}
      />

      <div className="mt-6">
        <GoogleAuthButton
          label="Continue with Google"
          role={data.role}
          disabled={isSubmitting}
        />
      </div>

      <AuthDivider />

      <form
        onSubmit={handleSubmit}
        aria-label="Sign in form"
        className="space-y-5"
      >
        <div className="space-y-2">
          <Label htmlFor="sign-in-email" className="text-white/80">
            Email address
          </Label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/35"
              aria-hidden="true"
            />
            <Input
              id="sign-in-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={data.email}
              onChange={handleChange}
              disabled={isSubmitting}
              className={fieldClassName}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="sign-in-password" className="text-white/80">
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs text-white/45 transition-colors hover:text-white"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="sign-in-password"
            name="password"
            autoComplete="current-password"
            required
            minLength={8}
            placeholder="Enter your password"
            value={data.password}
            onChange={handleChange}
            disabled={isSubmitting}
            className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/30 focus-visible:border-[#FFA14A] focus-visible:ring-[#FFA14A]/20 md:h-11"
          />
        </div>

        <div className="flex items-center gap-3">
          <Checkbox
            id="remember-me"
            name="rememberMe"
            checked={data.remember}
            onCheckedChange={handleRememberChange}
            disabled={isSubmitting}
            className="border-white/25 data-checked:border-[#FF8A00] data-checked:bg-[#FF8A00] data-checked:text-[#160d02]"
          />
          <Label
            htmlFor="remember-me"
            className="text-sm font-normal text-white/55"
          >
            Keep me signed in
          </Label>
        </div>

        {status && <FormStatus type={status.type} message={status.message} />}

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="h-11 w-full gap-2 rounded-xl bg-[#FF8A00] text-[#160d02] hover:bg-[#ffa02b]"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-4" aria-hidden="true" />
          )}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </AuthCard>
  )
}
