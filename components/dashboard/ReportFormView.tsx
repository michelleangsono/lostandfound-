"use client";

import { useState } from "react";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { ItemWithDetail } from "@/lib/types";
import { photoProxyUrl, sortPhotosByID } from "@/lib/images";

const REPORT_TYPES = [
  "Claim issue",
  "Incorrect details",
  "Damaged item",
  "Other",
];

export function ReportFormView({
  item,
  onBack,
  onSubmit,
}: {
  item: ItemWithDetail;
  onBack: () => void;
  onSubmit: (data: {
    itemID: number;
    reportType: string;
    description: string;
  }) => Promise<void> | void;
}) {
  const [reportType, setReportType] = useState(REPORT_TYPES[0]);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const firstPhoto = sortPhotosByID(item.photos).find(
    (photo) => photo.filePath
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError("Tell staff what is wrong with this item");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        itemID: item.itemID,
        reportType,
        description: description.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send report");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <header className="bg-[#0f3d79] px-4 pt-12 pb-4 flex items-center gap-3 shrink-0">
        <button
          onClick={onBack}
          className="text-white p-1 hover:bg-white/10 rounded-full transition-colors"
          aria-label="Back"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-white">Report an issue</h1>
      </header>

      <main className="flex-1 overflow-y-auto bg-[#131315] p-5 flex flex-col [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Item being reported */}
          <div className="bg-[#1c1c1e] border border-zinc-800 rounded-2xl p-3.5 flex items-center gap-3">
            {firstPhoto?.filePath ? (
              <img
                src={photoProxyUrl(firstPhoto.filePath)}
                alt={item.name ?? "Item photo"}
                loading="lazy"
                draggable={false}
                className="w-14 h-14 rounded-xl object-cover flex-shrink-0 bg-zinc-800"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-zinc-800 flex items-center justify-center flex-shrink-0 text-zinc-500">
                <AlertCircle size={20} />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] text-zinc-500 font-semibold uppercase tracking-wider">
                Reporting
              </p>
              <p className="text-zinc-100 font-semibold truncate">
                {item.name ?? `Item #${item.itemID}`}
              </p>
              <p className="text-zinc-500 text-xs truncate">
                {item.category?.name || "Other"}
                {" · "}
                {item.zoneLabel || item.location || "Unknown zone"}
              </p>
            </div>
          </div>

          <div className="bg-[#1c1c1e] border border-zinc-800 rounded-xl p-4 flex gap-3 items-start">
            <AlertCircle
              size={20}
              className="text-[#3b82f6] shrink-0 mt-0.5"
            />
            <p className="text-[13px] text-zinc-400 leading-snug">
              Let staff know what is wrong with this item. They will review your
              report and get back to you.
            </p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs text-zinc-400 font-semibold uppercase tracking-wider block mb-1.5">
              What is the issue? *
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full bg-[#1c1c1e] border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 outline-none focus:border-[#2563eb]"
            >
              {REPORT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-zinc-400 font-semibold uppercase tracking-wider block mb-1.5">
              Description *
            </label>
            <textarea
              required
              rows={5}
              placeholder="Tell staff what is wrong with this item"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#1c1c1e] border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 outline-none focus:border-[#2563eb] resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-4 w-full bg-[#0f3d79] hover:bg-[#154fa1] text-white font-semibold py-3.5 rounded-xl transition-colors shadow-lg disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Submit report"}
          </button>
        </form>
      </main>
    </>
  );
}
