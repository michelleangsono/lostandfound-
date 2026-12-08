import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/supabase"
import { getUser, requireStaff } from "@/lib/serverAuth"
import { getItemByID } from "@/lib/itemsServer"
import {
  getReportByID,
  mapReport,
  RawReportRow,
  REPORT_SELECT,
} from "@/lib/reportsServer"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const actorID = Number(searchParams.get("actorID"))
  const userID = Number(searchParams.get("userID"))

  // Staff can view every report; students can only read their own.
  if (Number.isFinite(actorID) && actorID > 0) {
    const actor = await requireStaff(actorID)

    if (!actor) {
      return NextResponse.json(
        { error: "Only staff can view all reports" },
        { status: 403 }
      )
    }

    const { data, error } = await db
      .from("reports")
      .select(REPORT_SELECT)
      .order("createdAt", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(
      ((data ?? []) as unknown as RawReportRow[]).map(mapReport)
    )
  }

  if (Number.isFinite(userID) && userID > 0) {
    const user = await getUser(userID)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 403 })
    }

    const { data, error } = await db
      .from("reports")
      .select(REPORT_SELECT)
      .eq("userID", userID)
      .order("createdAt", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(
      ((data ?? []) as unknown as RawReportRow[]).map(mapReport)
    )
  }

  return NextResponse.json(
    { error: "actorID or userID is required" },
    { status: 400 }
  )
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const itemID = Number(body.itemID)
  const userID = Number(body.userID)

  if (!Number.isFinite(itemID) || !Number.isFinite(userID)) {
    return NextResponse.json(
      { error: "itemID and userID are required" },
      { status: 400 }
    )
  }

  const user = await getUser(userID)
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 403 })
  }

  const item = await getItemByID(itemID)
  if (!item) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 })
  }

  const description = String(body.description ?? "").trim()
  if (!description) {
    return NextResponse.json(
      { error: "description is required" },
      { status: 400 }
    )
  }

  const reportType = String(body.reportType ?? "Other").trim() || "Other"

  const { data: inserted, error } = await db
    .from("reports")
    .insert({
      itemID,
      userID,
      reportType,
      description,
      status: "pending",
    })
    .select("reportID")
    .single()

  if (error || !inserted) {
    return NextResponse.json(
      { error: error?.message ?? "Could not submit report" },
      { status: 500 }
    )
  }

  const report = await getReportByID(inserted.reportID)
  return NextResponse.json(report, { status: 201 })
}
