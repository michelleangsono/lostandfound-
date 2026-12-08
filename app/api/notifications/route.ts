import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/supabase"
import { getUser } from "@/lib/serverAuth"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const userID = Number(searchParams.get("userID"))

  if (!Number.isFinite(userID) || userID <= 0) {
    return NextResponse.json({ error: "userID is required" }, { status: 400 })
  }

  const user = await getUser(userID)
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 403 })
  }

  const { data, error } = await db
    .from("notifications")
    .select("*")
    .eq("userID", userID)
    .order("createdAt", { ascending: false })
    .limit(50)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data ?? [])
}

export async function PATCH(request: NextRequest) {
  const body = await request.json()
  const userID = Number(body.userID)

  if (!Number.isFinite(userID) || userID <= 0) {
    return NextResponse.json({ error: "userID is required" }, { status: 400 })
  }

  const user = await getUser(userID)
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 403 })
  }

  const notificationID = Number(body.notificationID)

  let query = db
    .from("notifications")
    .update({ isRead: true })
    .eq("userID", userID)

  if (Number.isFinite(notificationID) && notificationID > 0) {
    query = query.eq("id", notificationID)
  }

  const { data, error } = await query.select("*")

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data ?? [])
}
