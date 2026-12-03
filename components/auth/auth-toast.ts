export const AUTH_TOAST_KEY = "hireloop:pending-auth-toast"

export type PendingAuthToast = "sign-in" | "sign-up"

export function markPendingAuthToast(value: PendingAuthToast) {
  try {
    window.sessionStorage.setItem(AUTH_TOAST_KEY, value)
  } catch {
    // Session storage can be unavailable in private browsing; the toast is optional.
  }
}

export function consumePendingAuthToast(): PendingAuthToast | null {
  try {
    const value = window.sessionStorage.getItem(AUTH_TOAST_KEY)

    if (value === "sign-in" || value === "sign-up") {
      window.sessionStorage.removeItem(AUTH_TOAST_KEY)
      return value
    }
  } catch {
    // Ignore storage failures.
  }

  return null
}

export function clearPendingAuthToast() {
  try {
    window.sessionStorage.removeItem(AUTH_TOAST_KEY)
  } catch {
    // Ignore storage failures.
  }
}
