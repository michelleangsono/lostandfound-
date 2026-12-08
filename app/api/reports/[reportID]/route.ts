import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/supabase"
import { requireStaff } from "@/lib/serverAuth"
import { getReportByID } from "@/lib/reportsServer"

type RouteContext = { params: Promise<{ reportID: string }> }

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { reportID: rawReportID } = await context.params
  const reportID = Number(rawReportID)

  if (!Number.isFinite(reportID)) {
    return NextResponse.json({ error: "Invalid report id" }, { status: 400 })
  }

  const body = await request.json()
  const actor = await requireStaff(Number(body.actorID))

  if (!actor) {
    return NextResponse.json(
      { error: "Only staff can resolve reports" },
      { status: 403 }
    )
  }

  const status = String(body.status ?? "resolved").trim() || "resolved"

  const { error } = await db
    .from("reports")
    .update({ status, resolveBy: actor.userID })
    .eq("reportID", reportID)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const report = await getReportByID(reportID)
  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 })
  }

  return NextResponse.json(report)
}
