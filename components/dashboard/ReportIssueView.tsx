"use client";

import { AlertCircle, Flag } from "lucide-react";
import { Report } from "@/lib/types";
import { formatDateTime } from "@/lib/format";

function StatusBadge({ status }: { status: string | null }) {
  const resolved = status === "resolved";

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
  );
}

export function ReportIssueView({
  reports,
  loading,
  onSelectItem,
}: {
  reports: Report[];
  loading: boolean;
  onSelectItem: (itemID: number) => void;
}) {
  return (
    <>
      <header className="bg-[#0f3d79] px-4 pt-12 pb-4 shrink-0">
        <h1 className="text-lg font-bold text-white">My reports</h1>
      </header>

      <main className="flex-1 overflow-y-auto bg-[#131315] flex flex-col [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
        <div className="p-5 flex flex-col gap-4">
          {loading ? (
            <div className="text-center py-12 text-zinc-500">
              Loading your reports...
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-12 h-12 rounded-full bg-zinc-800/80 flex items-center justify-center mx-auto mb-3 text-zinc-400">
                <Flag size={22} />
              </div>
              <h3 className="text-zinc-200 font-semibold mb-1">No reports yet</h3>
              <p className="text-zinc-500 text-sm leading-snug">
                Open an item and tap the flag icon to report an issue with it.
              </p>
            </div>
          ) : (
            reports.map((report) => (
              <button
                key={report.reportID}
                onClick={() => onSelectItem(report.itemID)}
                className="w-full text-left bg-[#1c1c1e] border border-zinc-800 rounded-2xl p-4 flex flex-col gap-2 hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-zinc-100 font-semibold truncate">
                      {report.item?.name ?? `Item #${report.itemID}`}
                    </p>
                    <p className="text-zinc-500 text-xs mt-0.5">
                      {report.reportType || "Report"}
                    </p>
                  </div>
                  <StatusBadge status={report.status} />
                </div>

                {report.description && (
                  <p className="text-zinc-400 text-sm leading-snug line-clamp-3">
                    {report.description}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 border-t border-zinc-800 pt-2 mt-1">
                  <span className="text-zinc-500 text-[11px]">
                    {formatDateTime(report.createdAt)}
                  </span>
                  {report.status === "resolved" && (
                    <span className="text-emerald-300/80 text-[11px] truncate">
                      Resolved by {report.resolver?.fullName || "staff"}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}

          <div className="bg-[#151515] rounded-2xl p-4 flex gap-3 items-start border border-zinc-800/80 mt-2 mb-6">
            <AlertCircle size={18} className="text-[#3b82f6] shrink-0 mt-0.5" />
            <p className="text-[13px] text-zinc-400 leading-snug">
              Reports are tied to a specific item. Open the item you want to
              report and tap the flag icon in its details. If your item is not
              in the list, please visit the lost &amp; found office.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
