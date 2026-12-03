import type { Metadata } from "next"

import { CompleteGoogleSignUp } from "@/components/auth/complete-google-signup"

export const metadata: Metadata = {
  title: "Finish setting up · Hireloop",
  description: "Finish setting up your Hireloop account.",
}

export default function CompleteSignUpPage() {
  return <CompleteGoogleSignUp />
}
