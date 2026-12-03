type AuthErrorLike =
  | {
      code?: string
      message?: string
    }
  | null
  | undefined

export function getAuthErrorMessage(
  error: AuthErrorLike,
  fallback: string
): string {
  switch (error?.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Incorrect email or password. Please try again."
    case "INVALID_EMAIL":
      return "Please enter a valid email address."
    case "EMAIL_NOT_VERIFIED":
      return "Please verify your email address before signing in."
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with this email already exists. Try signing in instead."
    case "PASSWORD_TOO_SHORT":
      return "Your password must be at least 8 characters long."
    case "PASSWORD_TOO_LONG":
      return "That password is too long. Please choose a shorter one."
    default:
      // Never surface raw server messages: they can reveal validation rules or
      // account details. Show a safe, caller-provided message instead.
      return fallback
  }
}
