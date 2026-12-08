"use client"

import { Flag, Mail, ShieldCheck, X } from "lucide-react"
import { Report, ReporterSummary } from "@/lib/types"
import { formatDateTime } from "@/lib/format"

function getInitials(reporter: ReporterSummary): string {
  const source = reporter.fullName?.trim() || reporter.email || "?"
  const parts = source.split(/\s+/).filter(Boolean)

  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }

  return source.slice(0, 2).toUpperCase()
}

function StatusBadge({ status }: { status: string | null }) {
  const resolved = status === "resolved"

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
        resolved
          ? "bg-emerald-500/15 text-emerald-300"
          : "bg-amber-500/15 text-amber-300"
      }`}
    >
      {resolved ? "Resolved" : status || "Pending"}
    </span>
  )
}

export function ReporterDetailModal({
  reporter,
  reports,
  onClose,
}: {
  reporter: ReporterSummary
  reports: Report[]
  onClose: () => void
}) {
  const pending = reports.filter(
    (report) => report.status !== "resolved"
  ).length
  const mailto = reporter.email
    ? `mailto:${reporter.email}?subject=${encodeURIComponent(
        "Lost & Found report follow-up"
      )}`
    : null

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#1c1c1e] border border-zinc-800 rounded-2xl shadow-2xl">
        <div className="sticky top-0 bg-[#1c1c1e] border-b border-zinc-800 px-5 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-white font-bold text-lg">Reporter details</h2>
            <p className="text-zinc-500 text-xs mt-0.5">
              Contact this student to follow up on their report.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-center gap-4 bg-[#171719] border border-zinc-800 rounded-2xl p-4">
            <div className="w-14 h-14 rounded-full bg-[#0f3d79] text-white text-lg font-bold flex items-center justify-center shrink-0">
              {getInitials(reporter)}
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold truncate">
                {reporter.fullName || "Unnamed user"}
              </p>
              <p className="text-zinc-500 text-xs mt-0.5">
                User ID #{reporter.userID}
              </p>
              {reporter.role && (
                <span
                  className={`inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    reporter.role === "STAFF"
                      ? "bg-[#3b82f6]/15 text-[#60a5fa]"
                      : "bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  <ShieldCheck size={12} />
                  {reporter.role}
                </span>
              )}
            </div>
          </div>

          <div className="bg-[#171719] border border-zinc-800 rounded-2xl divide-y divide-zinc-800/80">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
                <Mail size={15} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider">
                  Email
                </p>
                {reporter.email ? (
                  <a
                    href={`mailto:${reporter.email}`}
                    className="text-sm text-[#60a5fa] hover:text-blue-300 hover:underline truncate block"
                  >
                    {reporter.email}
                  </a>
                ) : (
                  <p className="text-sm text-zinc-400">—</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
                <Flag size={15} />
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider">
                  Reports submitted
                </p>
                <p className="text-sm text-zinc-100">
                  {reports.length} total
                  <span className="text-zinc-500"> · </span>
                  <span className={pending > 0 ? "text-amber-300" : undefined}>
                    {pending} pending
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-[11px] text-zinc-500 font-semibold uppercase tracking-wider mb-2">
              Their reports
            </p>
            {reports.length === 0 ? (
              <div className="text-center py-6 px-4 bg-[#171719] border border-zinc-800 rounded-2xl text-zinc-500 text-sm">
                No other reports from this user.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {reports.map((report) => (
                  <div
                    key={report.reportID}
                    className="bg-[#171719] border border-zinc-800 rounded-xl px-4 py-3 flex flex-col gap-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-zinc-100 text-sm font-medium truncate">
                        {report.item?.name ?? `Item #${report.itemID}`}
                      </p>
                      <StatusBadge status={report.status} />
                    </div>
                    <p className="text-zinc-500 text-xs">
                      {report.reportType || "Report"} ·{" "}
                      {formatDateTime(report.createdAt)}
                    </p>
                    {report.description && (
                      <p className="text-zinc-400 text-xs leading-snug line-clamp-2">
                        {report.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-zinc-700 text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              Close
            </button>
            {mailto ? (
              <a
                href={mailto}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0f3d79] text-white hover:bg-[#154fa1] transition-colors"
              >
                <Mail size={16} />
                Email reporter
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-zinc-800 text-zinc-500 cursor-not-allowed">
                <Mail size={16} />
                No email
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
