import { AuthUser } from "@/lib/types"

export function getCurrentUser(): AuthUser | null {
  if (typeof window === "undefined") return null
  try {
    const raw = sessionStorage.getItem("user")
    if (!raw) return null
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function getCurrentUserId(): number | null {
  return getCurrentUser()?.userID ?? null
}

export function clearCurrentUser() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem("user")
  }
}
