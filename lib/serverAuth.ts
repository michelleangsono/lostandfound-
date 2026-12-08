import { db } from "@/lib/supabase"
import { AuthUser, Role } from "@/lib/types"

export async function getUser(userID: number | null | undefined): Promise<AuthUser | null> {
  if (!userID) return null

  const { data, error } = await db
    .from("users")
    .select("userID,email,fullName,role")
    .eq("userID", userID)
    .maybeSingle()

  if (error) {
    console.error("Error fetching user:", error)
    return null
  }

  return (data as AuthUser | null) ?? null
}

export async function requireRole(
  userID: number | null | undefined,
  role: Role
): Promise<AuthUser | null> {
  const user = await getUser(userID)
  if (!user || user.role !== role) return null
  return user
}

export async function requireStaff(
  userID: number | null | undefined
): Promise<AuthUser | null> {
  return requireRole(userID, "STAFF")
}
