"use client"

import {
  PackageOpen,
  Pencil,
  RotateCcw,
  Trash2,
  UserRound,
} from "lucide-react"
import { ItemWithDetail } from "@/lib/types"
import { formatDate } from "@/lib/format"

function ItemThumb({ item }: { item: ItemWithDetail }) {
  const photo = item.photos[0]?.filePath ?? null

  if (!photo) {
    return (
      <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-500 shrink-0">
        <PackageOpen size={18} />
      </div>
    )
  }

  return (
    <img
      src={`/api/proxy-image?url=${encodeURIComponent(photo)}`}
      alt={item.name ?? "Item photo"}
      className="w-12 h-12 rounded-xl object-cover bg-zinc-800 shrink-0"
    />
  )
}

function StatusBadge({ claimed }: { claimed: boolean }) {
  return claimed ? (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300">
      Claimed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300">
      Available
    </span>
  )
}

function ItemActions({
  item,
  onEdit,
  onDelete,
  onReleaseClaim,
}: {
  item: ItemWithDetail
  onEdit: (item: ItemWithDetail) => void
  onDelete: (item: ItemWithDetail) => void
  onReleaseClaim: (item: ItemWithDetail) => void
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onEdit(item)}
        title="Edit item"
        aria-label="Edit item"
        className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
      >
        <Pencil size={16} />
      </button>
      {item.isClaimed && (
        <button
          onClick={() => onReleaseClaim(item)}
          title="Release claim"
          aria-label="Release claim"
          className="p-2 rounded-lg text-amber-300 hover:bg-amber-500/10 transition-colors"
        >
          <RotateCcw size={16} />
        </button>
      )}
      <button
        onClick={() => onDelete(item)}
        title="Delete item"
        aria-label="Delete item"
        className="p-2 rounded-lg text-rose-300 hover:bg-rose-500/10 transition-colors"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}

function ItemLocation({ item }: { item: ItemWithDetail }) {
  const parts = [
    item.zoneLabel,
    item.shelf !== null ? `Shelf ${item.shelf}` : null,
    item.location,
  ].filter(Boolean)

  return (
    <span className="text-zinc-400">{parts.join(" · ") || "—"}</span>
  )
}

export function ItemsTable({
  items,
  onEdit,
  onDelete,
  onReleaseClaim,
}: {
  items: ItemWithDetail[]
  onEdit: (item: ItemWithDetail) => void
  onDelete: (item: ItemWithDetail) => void
  onReleaseClaim: (item: ItemWithDetail) => void
}) {
  if (items.length === 0) {
    return (
      <div className="text-center py-16 px-4 bg-[#1c1c1e] border border-zinc-800 rounded-2xl">
        <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-3 text-zinc-400">
          <PackageOpen size={22} />
        </div>
        <h3 className="text-zinc-200 font-semibold mb-1">No items found</h3>
        <p className="text-zinc-500 text-sm">
          Add a found item or change your filters.
        </p>
      </div>
    )
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-zinc-800 bg-[#1c1c1e]">
        <table className="w-full text-sm">
          <thead className="bg-[#171719] text-zinc-400">
            <tr>
              <th className="text-left font-semibold px-4 py-3">Item</th>
              <th className="text-left font-semibold px-4 py-3">Category</th>
              <th className="text-left font-semibold px-4 py-3">Location</th>
              <th className="text-left font-semibold px-4 py-3">Status</th>
              <th className="text-left font-semibold px-4 py-3">Claimed by</th>
              <th className="text-left font-semibold px-4 py-3">Added</th>
              <th className="text-right font-semibold px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {items.map((item) => (
              <tr key={item.itemID} className="hover:bg-zinc-900/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3 min-w-[220px]">
                    <ItemThumb item={item} />
                    <div className="min-w-0">
                      <p className="text-zinc-100 font-semibold truncate max-w-[260px]">
                        {item.name ?? "Untitled item"}
                      </p>
                      <p className="text-zinc-500 text-xs truncate max-w-[260px]">
                        {item.description || `Item #${item.itemID}`}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-zinc-300">
                  {item.category?.name || "—"}
                </td>
                <td className="px-4 py-3">
                  <ItemLocation item={item} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge claimed={!!item.isClaimed} />
                </td>
                <td className="px-4 py-3">
                  {item.claims[0]?.user?.fullName ? (
                    <span className="inline-flex items-center gap-1.5 text-zinc-300">
                      <UserRound size={14} className="text-zinc-500" />
                      {item.claims[0].user.fullName}
                    </span>
                  ) : (
                    <span className="text-zinc-600">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-zinc-400 whitespace-nowrap">
                  {formatDate(item.dateAdded)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <ItemActions
                      item={item}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onReleaseClaim={onReleaseClaim}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden flex flex-col gap-3">
        {items.map((item) => (
          <div
            key={item.itemID}
            className="bg-[#1c1c1e] border border-zinc-800 rounded-2xl p-4 flex flex-col gap-3"
          >
            <div className="flex items-start gap-3">
              <ItemThumb item={item} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-zinc-100 font-semibold truncate">
                    {item.name ?? "Untitled item"}
                  </p>
                  <StatusBadge claimed={!!item.isClaimed} />
                </div>
                <p className="text-zinc-500 text-xs mt-0.5">
                  {item.category?.name || "Uncategorised"}
                </p>
                <p className="text-zinc-400 text-xs mt-2">
                  <ItemLocation item={item} />
                </p>
                {item.claims[0]?.user?.fullName && (
                  <p className="text-zinc-400 text-xs mt-1">
                    Claimed by {item.claims[0].user.fullName}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-zinc-800 pt-3">
              <span className="text-zinc-500 text-xs">
                {formatDate(item.dateAdded)}
              </span>
              <ItemActions
                item={item}
                onEdit={onEdit}
                onDelete={onDelete}
                onReleaseClaim={onReleaseClaim}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
