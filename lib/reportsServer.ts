import { db } from "@/lib/supabase"
import { Report, ReporterSummary } from "@/lib/types"

export const REPORT_SELECT = [
  "*",
  "items!reports_itemID_fkey(itemID,name)",
  "users!reports_userID_fkey(userID,fullName,email,role)",
  "resolver:users!reports_resolveBy_fkey(userID,fullName)",
].join(",")

export interface RawReportRow {
  [key: string]: unknown
  items?: { itemID: number; name: string | null } | null
  users?: ReporterSummary | null
  resolver?: { userID: number; fullName: string | null } | null
}

export function mapReport(row: RawReportRow): Report {
  const { items, users, resolver, ...report } = row

  return {
    ...(report as unknown as Report),
    item: items ?? null,
    user: users ?? null,
    resolver: resolver ?? null,
  }
}

export async function getReportByID(reportID: number): Promise<Report | null> {
  const { data, error } = await db
    .from("reports")
    .select(REPORT_SELECT)
    .eq("reportID", reportID)
    .maybeSingle()

  if (error) throw error
  return data ? mapReport(data as unknown as RawReportRow) : null
}
