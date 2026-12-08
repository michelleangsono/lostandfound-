import { db } from "@/lib/supabase"
import { AuthUser, User } from "@/lib/types"

export const createUser = async ({ email, fullName, password, role }: User) => {
    const { error } = await db.from("users").insert({ email, fullName, password, role })
    if (error) {
        console.error("Error creating user:", error)
        throw error
    }
    return true
}

export const verifyUser = async ({
    email,
    password,
}: Pick<User, "email" | "password">): Promise<AuthUser | null> => {
    const { data, error } = await db
        .from("users")
        .select("userID,email,fullName,role")
        .eq("email", email)
        .eq("password", password)
        .limit(1)

    if (error) {
        console.error("Error verifying user:", error)
        throw error
    }

    const user = (data?.[0] as AuthUser | undefined) ?? null
    if (user) {
        sessionStorage.setItem("user", JSON.stringify(user))
    }
    return user
}
