import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/supabase"
import { requireStaff } from "@/lib/serverAuth"

export async function GET() {
  const { data, error } = await db
    .from("categories")
    .select("categoryID,name")
    .order("name", { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data ?? [])
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const actor = await requireStaff(Number(body.actorID))

  if (!actor) {
    return NextResponse.json(
      { error: "Only staff can create categories" },
      { status: 403 }
    )
  }

  const name = String(body.name ?? "").trim()
  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 })
  }

  const { data: existing } = await db
    .from("categories")
    .select("categoryID,name")
    .eq("name", name)
    .limit(1)

  if (existing && existing.length > 0) {
    return NextResponse.json(existing[0])
  }

  const { data, error } = await db
    .from("categories")
    .insert({ name })
    .select("categoryID,name")
    .single()

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Could not create category" },
      { status: 500 }
    )
  }

  return NextResponse.json(data, { status: 201 })
}
