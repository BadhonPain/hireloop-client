import { isUserRole, type UserRole } from "@/lib/roles"

export const AUTH_TOAST_KEY = "hireloop:pending-auth-toast"

export type PendingAuthMode = "sign-in" | "sign-up"

export type PendingAuth = {
  mode: PendingAuthMode
  role: UserRole | null
}

function isPendingAuthMode(value: unknown): value is PendingAuthMode {
  return value === "sign-in" || value === "sign-up"
}

export function markPendingAuthToast(mode: PendingAuthMode, role?: UserRole) {
  try {
    window.sessionStorage.setItem(
      AUTH_TOAST_KEY,
      JSON.stringify({ mode, role: role ?? null })
    )
  } catch {
    // Session storage can be unavailable in private browsing; the toast is optional.
  }
}

export function readPendingAuthToast(): PendingAuth | null {
  try {
    const raw = window.sessionStorage.getItem(AUTH_TOAST_KEY)

    if (!raw) {
      return null
    }

    // Support the original string format from an already-open browser tab.
    if (isPendingAuthMode(raw)) {
      return { mode: raw, role: null }
    }

    const parsed = JSON.parse(raw) as {
      mode?: unknown
      role?: unknown
    }

    if (!isPendingAuthMode(parsed.mode)) {
      return null
    }

    return {
      mode: parsed.mode,
      role: isUserRole(parsed.role) ? parsed.role : null,
    }
  } catch {
    // Ignore storage failures.
    return null
  }
}

export function consumePendingAuthToast(): PendingAuth | null {
  const pending = readPendingAuthToast()

  if (pending) {
    clearPendingAuthToast()
  }

  return pending
}

export function clearPendingAuthToast() {
  try {
    window.sessionStorage.removeItem(AUTH_TOAST_KEY)
  } catch {
    // Ignore storage failures.
  }
}
