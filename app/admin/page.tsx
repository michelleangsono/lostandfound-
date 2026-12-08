"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Plus, Search } from "lucide-react"
import { toast } from "sonner"
import { AdminHeader } from "@/components/admin/AdminHeader"
import { StatsCards } from "@/components/admin/StatsCards"
import { ItemsTable } from "@/components/admin/ItemsTable"
import { ItemFormModal } from "@/components/admin/ItemFormModal"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { ReportsTable } from "@/components/admin/ReportsTable"
import { clearCurrentUser, getCurrentUser } from "@/lib/auth"
import { AuthUser, ItemInput, ItemWithDetail, Report } from "@/lib/types"
import { useAdminData } from "@/lib/useAdminData"

export default function AdminPage() {
  const router = useRouter()
  const [staff, setStaff] = useState<AuthUser | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let cancelled = false

    const checkAccess = async () => {
      await Promise.resolve()
      if (cancelled) return

      const user = getCurrentUser()

      if (!user) {
        router.replace("/")
        return
      }
      if (user.role !== "STAFF") {
        router.replace("/dashboard")
        return
      }

      setStaff(user)
      setChecking(false)
    }

    checkAccess()
    return () => {
      cancelled = true
    }
  }, [router])

  if (checking || !staff) {
    return (
      <div className="min-h-screen bg-[#131315] flex items-center justify-center text-zinc-400">
        <Loader2 size={28} className="animate-spin" />
      </div>
    )
  }

  return <AdminDashboard staff={staff} />
}

function AdminDashboard({ staff }: { staff: AuthUser }) {
  const router = useRouter()
  const {
    items,
    categories,
    reports,
    loading,
    reportsLoading,
    error,
    fetchReports,
    createItem,
    updateItem,
    deleteItem,
    releaseClaim,
    createCategory,
    resolveReport,
  } = useAdminData()

  const [tab, setTab] = useState<"items" | "reports">("items")
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState<
    "all" | "available" | "claimed"
  >("all")

  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<ItemWithDetail | null>(null)
  const [deletingItem, setDeletingItem] = useState<ItemWithDetail | null>(null)
  const [releasingItem, setReleasingItem] = useState<ItemWithDetail | null>(
    null
  )
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    const loadReports = async () => {
      await Promise.resolve()
      if (!cancelled) await fetchReports()
    }

    loadReports()
    return () => {
      cancelled = true
    }
  }, [fetchReports])

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const query = search.trim().toLowerCase()
      if (query) {
        const haystack = [
          item.name,
          item.description,
          item.zoneLabel,
          item.location,
          item.category?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()

        if (!haystack.includes(query)) return false
      }

      if (
        categoryFilter !== "all" &&
        String(item.categoryID) !== categoryFilter
      ) {
        return false
      }
      if (statusFilter === "available" && item.isClaimed) return false
      if (statusFilter === "claimed" && !item.isClaimed) return false

      return true
    })
  }, [items, search, categoryFilter, statusFilter])

  const claimedCount = items.filter((item) => item.isClaimed).length
  const pendingReports = reports.filter(
    (report) => report.status !== "resolved"
  ).length

  const openCreate = () => {
    setEditingItem(null)
    setFormOpen(true)
  }

  const openEdit = (item: ItemWithDetail) => {
    setEditingItem(item)
    setFormOpen(true)
  }

  const handleSave = async (input: ItemInput) => {
    if (editingItem) {
      await updateItem(editingItem.itemID, input)
      toast.success("Item updated")
    } else {
      await createItem(input)
      toast.success("Item added")
    }
  }

  const handleDelete = async () => {
    if (!deletingItem) return

    setActionLoading(true)
    try {
      await deleteItem(deletingItem.itemID)
      toast.success("Item deleted")
      setDeletingItem(null)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete the item"
      )
    } finally {
      setActionLoading(false)
    }
  }

  const handleRelease = async () => {
    if (!releasingItem) return

    setActionLoading(true)
    try {
      await releaseClaim(releasingItem.itemID)
      toast.success("Claim released — the item is available again")
      setReleasingItem(null)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not release the claim"
      )
    } finally {
      setActionLoading(false)
    }
  }

  const handleResolve = async (report: Report) => {
    try {
      await resolveReport(report.reportID)
      toast.success("Report resolved")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not resolve the report"
      )
    }
  }

  const handleCreateCategory = async (name: string) => {
    const category = await createCategory(name)
    toast.success(`Category "${category.name}" is ready`)
    return category
  }

  const handleSignOut = () => {
    clearCurrentUser()
    router.replace("/")
  }

  return (
    <div className="min-h-screen bg-[#131315] text-zinc-100">
      <AdminHeader staff={staff} onSignOut={handleSignOut} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        <StatsCards
          total={items.length}
          available={items.length - claimedCount}
          claimed={claimedCount}
          pendingReports={pendingReports}
        />

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex bg-[#1c1c1e] border border-zinc-800 rounded-xl p-1 self-start">
            <button
              onClick={() => setTab("items")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                tab === "items"
                  ? "bg-[#0f3d79] text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Items
            </button>
            <button
              onClick={() => setTab("reports")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                tab === "reports"
                  ? "bg-[#0f3d79] text-white"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Reports
              {pendingReports > 0 && (
                <span className="min-w-5 h-5 px-1 rounded-full bg-amber-500 text-[11px] font-bold text-black flex items-center justify-center">
                  {pendingReports}
                </span>
              )}
            </button>
          </div>

          {tab === "items" && (
            <button
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0f3d79] text-white hover:bg-[#154fa1] transition-colors self-start sm:self-auto"
            >
              <Plus size={16} />
              Add item
            </button>
          )}
        </div>

        {tab === "items" && (
          <>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 bg-[#1c1c1e] border border-zinc-800 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                <Search size={18} className="text-zinc-500 shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, description, zone, location..."
                  className="flex-1 bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="text-xs text-zinc-500 hover:text-zinc-300"
                  >
                    Clear
                  </button>
                )}
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-[#1c1c1e] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 outline-none focus:border-[#2563eb]"
              >
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option
                    key={category.categoryID}
                    value={category.categoryID}
                  >
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "all" | "available" | "claimed"
                  )
                }
                className="bg-[#1c1c1e] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-200 outline-none focus:border-[#2563eb]"
              >
                <option value="all">All statuses</option>
                <option value="available">Available</option>
                <option value="claimed">Claimed</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center py-16 text-zinc-500">
                Loading items...
              </div>
            ) : (
              <ItemsTable
                items={filteredItems}
                onEdit={openEdit}
                onDelete={setDeletingItem}
                onReleaseClaim={setReleasingItem}
              />
            )}
          </>
        )}

        {tab === "reports" && (
          <ReportsTable
            reports={reports}
            loading={reportsLoading}
            onResolve={handleResolve}
          />
        )}
      </main>

      {formOpen && (
        <ItemFormModal
          item={editingItem}
          categories={categories}
          onClose={() => setFormOpen(false)}
          onSave={handleSave}
          onCreateCategory={handleCreateCategory}
        />
      )}

      <ConfirmDialog
        open={!!deletingItem}
        title="Delete item?"
        message={`"${deletingItem?.name ?? "This item"}" and its photos, claims, and reports will be permanently deleted.`}
        confirmLabel="Delete item"
        loading={actionLoading}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={!!releasingItem}
        title="Release claim?"
        message={`This will remove the current claim on "${releasingItem?.name ?? "this item"}" and mark it available again.`}
        confirmLabel="Release claim"
        loading={actionLoading}
        onClose={() => setReleasingItem(null)}
        onConfirm={handleRelease}
      />
    </div>
  )
}
