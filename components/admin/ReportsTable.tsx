"use client"

import { useState } from "react"
import { CheckCircle2, Flag, UserRound } from "lucide-react"
import { Report, ReporterSummary } from "@/lib/types"
import { formatDateTime } from "@/lib/format"
import { ReporterDetailModal } from "./ReporterDetailModal"

function StatusBadge({ status }: { status: string | null }) {
  const resolved = status === "resolved"

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${
        resolved
          ? "bg-emerald-500/15 text-emerald-300"
          : "bg-amber-500/15 text-amber-300"
      }`}
    >
      {resolved ? "Resolved" : status || "Pending"}
    </span>
  )
}

export function ReportsTable({
  reports,
  loading,
  onResolve,
}: {
  reports: Report[]
  loading: boolean
  onResolve: (report: Report) => void
}) {
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "resolved"
  >("pending")
  const [selectedReporter, setSelectedReporter] =
    useState<ReporterSummary | null>(null)

  const reporterReports = selectedReporter
    ? reports.filter(
        (report) => report.user?.userID === selectedReporter.userID
      )
    : []

  const filtered = reports.filter((report) => {
    if (statusFilter === "all") return true
    if (statusFilter === "resolved") return report.status === "resolved"
    return report.status !== "resolved"
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        {(["pending", "resolved", "all"] as const).map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              statusFilter === status
                ? "bg-[#2563eb] border-[#2563eb] text-white"
                : "border-zinc-700 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            {status === "all"
              ? "All reports"
              : status === "pending"
                ? "Pending"
                : "Resolved"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-zinc-500">Loading reports...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 px-4 bg-[#1c1c1e] border border-zinc-800 rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-3 text-zinc-400">
            <Flag size={22} />
          </div>
          <h3 className="text-zinc-200 font-semibold mb-1">No reports here</h3>
          <p className="text-zinc-500 text-sm">
            Student reports that need attention will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-zinc-800 bg-[#1c1c1e]">
            <table className="w-full text-sm">
              <thead className="bg-[#171719] text-zinc-400">
                <tr>
                  <th className="text-left font-semibold px-4 py-3">Item</th>
                  <th className="text-left font-semibold px-4 py-3">Reporter</th>
                  <th className="text-left font-semibold px-4 py-3">Type</th>
                  <th className="text-left font-semibold px-4 py-3">
                    Description
                  </th>
                  <th className="text-left font-semibold px-4 py-3">Status</th>
                  <th className="text-left font-semibold px-4 py-3">
                    Submitted
                  </th>
                  <th className="text-left font-semibold px-4 py-3">
                    Resolved by
                  </th>
                  <th className="text-right font-semibold px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filtered.map((report) => (
                  <tr key={report.reportID} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3 text-zinc-200 font-medium">
                      {report.item?.name ?? `Item #${report.itemID}`}
                    </td>
                    <td className="px-4 py-3">
                      {report.user ? (
                        <button
                          onClick={() => setSelectedReporter(report.user)}
                          title="View reporter details"
                          className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white hover:underline underline-offset-2 transition-colors"
                        >
                          <UserRound size={14} className="text-zinc-500" />
                          <span className="truncate max-w-[160px]">
                            {report.user.fullName ||
                              report.user.email ||
                              `User #${report.user.userID}`}
                          </span>
                        </button>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">
                      {report.reportType || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-zinc-400 max-w-xs line-clamp-2">
                        {report.description || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={report.status} />
                    </td>
                    <td className="px-4 py-3 text-zinc-400 whitespace-nowrap">
                      {formatDateTime(report.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {report.resolver?.fullName || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        {report.status !== "resolved" ? (
                          <button
                            onClick={() => onResolve(report)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                          >
                            <CheckCircle2 size={14} />
                            Resolve
                          </button>
                        ) : (
                          <span className="text-zinc-600 text-xs">Done</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden flex flex-col gap-3">
            {filtered.map((report) => (
              <div
                key={report.reportID}
                className="bg-[#1c1c1e] border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-zinc-100 font-semibold">
                      {report.item?.name ?? `Item #${report.itemID}`}
                    </p>
                    <p className="text-zinc-500 text-xs mt-0.5">
                      {report.reportType || "Report"} ·{" "}
                      {report.user ? (
                        <button
                          onClick={() => setSelectedReporter(report.user)}
                          className="inline-flex items-center gap-1 text-[#60a5fa] hover:text-blue-300 hover:underline underline-offset-2"
                        >
                          <UserRound size={12} />
                          {report.user.fullName ||
                            report.user.email ||
                            `User #${report.user.userID}`}
                        </button>
                      ) : (
                        "Unknown reporter"
                      )}
                    </p>
                  </div>
                  <StatusBadge status={report.status} />
                </div>
                <p className="text-zinc-400 text-sm leading-snug">
                  {report.description || "No description"}
                </p>
                <div className="flex items-center justify-between border-t border-zinc-800 pt-2 mt-1">
                  <span className="text-zinc-500 text-[11px]">
                    {formatDateTime(report.createdAt)}
                  </span>
                  {report.status !== "resolved" ? (
                    <button
                      onClick={() => onResolve(report)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                    >
                      <CheckCircle2 size={14} />
                      Resolve
                    </button>
                  ) : (
                    <span className="text-zinc-600 text-xs">
                      Resolved by {report.resolver?.fullName || "staff"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {selectedReporter && (
        <ReporterDetailModal
          reporter={selectedReporter}
          reports={reporterReports}
          onClose={() => setSelectedReporter(null)}
        />
      )}
    </div>
  )
}
