"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Loader2, Mail, UserRound } from "lucide-react"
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
  roleLabels,
  SIGN_UP_ROLES,
  type SignUpRole,
  type UserRole,
} from "@/lib/roles"

type SignUpData = {
  name: string
  email: string
  password: string
  confirmPassword: string
  terms: boolean
  role: SignUpRole
}

type FormStatusState = {
  type: "success" | "error"
  message: string
}

const initialData: SignUpData = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  terms: false,
  role: "seeker",
}

const fieldClassName =
  "h-11 border-white/15 bg-white/5 pl-10 text-white placeholder:text-white/30 focus-visible:border-[#FFA14A] focus-visible:ring-[#FFA14A]/20 md:h-11"

export function SignUpForm() {
  const router = useRouter()
  const [data, setData] = useState<SignUpData>(initialData)
  const [status, setStatus] = useState<FormStatusState | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const passwordsMatch =
    data.confirmPassword.length === 0 || data.password === data.confirmPassword

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target

    setStatus(null)
    setData((current) => ({ ...current, [name]: value }))
  }

  function handleTermsChange(checked: boolean) {
    setStatus(null)
    setData((current) => ({ ...current, terms: checked }))
  }

  function handleRoleChange(role: UserRole) {
    if (!isSignUpRole(role)) {
      return
    }

    setStatus(null)
    setData((current) => ({ ...current, role }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    setStatus(null)

    if (data.password !== data.confirmPassword) {
      setStatus({
        type: "error",
        message: "Passwords do not match. Please check and try again.",
      })
      return
    }

    if (!data.terms) {
      setStatus({
        type: "error",
        message: "Please accept the terms to create your account.",
      })
      return
    }

    setIsSubmitting(true)
    // Any leftover OAuth intent from an abandoned Google attempt should not
    // apply to this email sign-up.
    clearPendingAuthToast()

    try {
      const { data: result, error } = await authClient.signUp.email({
        name: data.name.trim(),
        email: data.email.trim(),
        password: data.password,
        role: data.role,
      })

      if (error) {
        setStatus({
          type: "error",
          message: getAuthErrorMessage(
            error,
            "Unable to create your account. Please check your details and try again."
          ),
        })
        return
      }

      setStatus({
        type: "success",
        message: `Account created as a ${roleLabels[data.role].toLowerCase()}. Redirecting...`,
      })

      clearPendingAuthToast()

      const firstName = (result?.user.name ?? data.name.trim()).split(/\s+/)[0]
      const roleLabel = roleLabels[data.role].toLowerCase()

      toast.success("Account created", {
        description: firstName
          ? `Welcome to Hireloop, ${firstName}. Your ${roleLabel} account is ready.`
          : `Welcome to Hireloop. Your ${roleLabel} account is ready.`,
      })

      router.replace("/")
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
      active="sign-up"
      eyebrow="Create your account"
      title="Start your next chapter"
      description="Set up your Hireloop profile and get matched with roles worth your time."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-medium text-white underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RoleSelector
        value={data.role}
        roles={SIGN_UP_ROLES}
        onChange={handleRoleChange}
        disabled={isSubmitting}
      />

      <div className="mt-6">
        <GoogleAuthButton
          label="Sign up with Google"
          mode="sign-up"
          role={data.role}
          disabled={isSubmitting}
        />
      </div>

      <AuthDivider />

      <form
        onSubmit={handleSubmit}
        aria-label="Create account form"
        className="space-y-5"
      >
        <div className="space-y-2">
          <Label htmlFor="sign-up-name" className="text-white/80">
            Full name
          </Label>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/35"
              aria-hidden="true"
            />
            <Input
              id="sign-up-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              placeholder="Alex Morgan"
              value={data.name}
              onChange={handleChange}
              disabled={isSubmitting}
              className={fieldClassName}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sign-up-email" className="text-white/80">
            Email address
          </Label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/35"
              aria-hidden="true"
            />
            <Input
              id="sign-up-email"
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
          <Label htmlFor="sign-up-password" className="text-white/80">
            Password
          </Label>
          <PasswordInput
            id="sign-up-password"
            name="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Create a password"
            value={data.password}
            onChange={handleChange}
            disabled={isSubmitting}
            className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/30 focus-visible:border-[#FFA14A] focus-visible:ring-[#FFA14A]/20 md:h-11"
          />
          <p className="text-xs text-white/40">Use at least 8 characters.</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="sign-up-confirm-password" className="text-white/80">
            Confirm password
          </Label>
          <PasswordInput
            id="sign-up-confirm-password"
            name="confirmPassword"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Repeat your password"
            value={data.confirmPassword}
            onChange={handleChange}
            disabled={isSubmitting}
            aria-invalid={!passwordsMatch}
            className="h-11 border-white/15 bg-white/5 text-white placeholder:text-white/30 focus-visible:border-[#FFA14A] focus-visible:ring-[#FFA14A]/20 md:h-11"
          />
          {!passwordsMatch && (
            <p className="text-xs text-red-300">Passwords do not match.</p>
          )}
        </div>

        <div className="flex items-start gap-3">
          <Checkbox
            id="accept-terms"
            name="terms"
            checked={data.terms}
            onCheckedChange={handleTermsChange}
            disabled={isSubmitting}
            className="mt-0.5 border-white/25 data-checked:border-[#FF8A00] data-checked:bg-[#FF8A00] data-checked:text-[#160d02]"
          />
          <div className="text-sm leading-5 text-white/55">
            <Label
              htmlFor="accept-terms"
              className="inline font-normal text-white/55"
            >
              I agree to the
            </Label>{" "}
            <Link
              href="/terms"
              className="text-white underline-offset-4 hover:underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="text-white underline-offset-4 hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </div>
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
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  )
}
