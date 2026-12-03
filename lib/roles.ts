export const USER_ROLES = ["seeker", "recruiter", "admin"] as const
export type UserRole = (typeof USER_ROLES)[number]

export const SIGN_UP_ROLES = ["seeker", "recruiter"] as const
export type SignUpRole = (typeof SIGN_UP_ROLES)[number]

export const roleLabels: Record<UserRole, string> = {
  seeker: "Job seeker",
  recruiter: "Recruiter",
  admin: "Admin",
}

export const roleDescriptions: Record<UserRole, string> = {
  seeker: "Find and apply for your next role",
  recruiter: "Hire talent for your team",
  admin: "Manage the Hireloop platform",
}

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
  )
}

export function isSignUpRole(value: unknown): value is SignUpRole {
  return (
    typeof value === "string" &&
    (SIGN_UP_ROLES as readonly string[]).includes(value)
  )
}

export function getRoleLabel(value: unknown) {
  return isUserRole(value) ? roleLabels[value] : null
}
