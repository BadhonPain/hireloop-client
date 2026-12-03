import type { Metadata } from "next"

import { SignUpForm } from "@/components/auth/sign-up-form"

export const metadata: Metadata = {
  title: "Create account · Hireloop",
  description: "Create your Hireloop account.",
}

export default function SignUpPage() {
  return <SignUpForm />
}
