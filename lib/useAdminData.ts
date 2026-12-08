"use client"

import { useCallback, useEffect, useState } from "react"
import { getCurrentUserId } from "@/lib/auth"
import { Category, ItemInput, ItemWithDetail, Report } from "@/lib/types"

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options)
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new Error(data.error ?? "Request failed")
  return data as unknown as T
}

const jsonHeaders = { "Content-Type": "application/json" }

function actingUserId(): number {
  const userID = getCurrentUserId()
  if (!userID) throw new Error("Please sign in again")
  return userID
}

export function useAdminData() {
  const [items, setItems] = useState<ItemWithDetail[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [reportsLoading, setReportsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchItems = useCallback(async () => {
    setItems(await api<ItemWithDetail[]>("/api/items"))
  }, [])

  const fetchCategories = useCallback(async () => {
    setCategories(await api<Category[]>("/api/categories"))
  }, [])

  const fetchReports = useCallback(async () => {
    setReportsLoading(true)
    try {
      const actorID = actingUserId()
      setReports(await api<Report[]>(`/api/reports?actorID=${actorID}`))
    } finally {
      setReportsLoading(false)
    }
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      await Promise.all([fetchItems(), fetchCategories()])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data")
    } finally {
      setLoading(false)
    }
  }, [fetchItems, fetchCategories])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const [itemsData, categoriesData] = await Promise.all([
          api<ItemWithDetail[]>("/api/items"),
          api<Category[]>("/api/categories"),
        ])

        if (!cancelled) {
          setItems(itemsData)
          setCategories(categoriesData)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load data"
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const createItem = useCallback(async (input: ItemInput) => {
    const item = await api<ItemWithDetail>("/api/items", {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ ...input, actorID: actingUserId() }),
    })
    setItems((prev) => [item, ...prev])
    return item
  }, [])

  const updateItem = useCallback(async (itemID: number, input: ItemInput) => {
    const item = await api<ItemWithDetail>(`/api/items/${itemID}`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ ...input, actorID: actingUserId() }),
    })
    setItems((prev) =>
      prev.map((current) => (current.itemID === itemID ? item : current))
    )
    return item
  }, [])

  const deleteItem = useCallback(async (itemID: number) => {
    const actorID = actingUserId()
    await api<{ ok: boolean }>(`/api/items/${itemID}?actorID=${actorID}`, {
      method: "DELETE",
    })
    setItems((prev) => prev.filter((item) => item.itemID !== itemID))
  }, [])

  const releaseClaim = useCallback(
    async (itemID: number) => {
      await api<{ ok: boolean }>("/api/claims", {
        method: "DELETE",
        headers: jsonHeaders,
        body: JSON.stringify({ itemID, actorID: actingUserId() }),
      })
      await fetchItems()
    },
    [fetchItems]
  )

  const createCategory = useCallback(async (name: string) => {
    const category = await api<Category>("/api/categories", {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ name, actorID: actingUserId() }),
    })
    setCategories((prev) =>
      prev.some((item) => item.categoryID === category.categoryID)
        ? prev
        : [...prev, category].sort((a, b) => a.name.localeCompare(b.name))
    )
    return category
  }, [])

  const resolveReport = useCallback(async (reportID: number) => {
    const report = await api<Report>(`/api/reports/${reportID}`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ actorID: actingUserId(), status: "resolved" }),
    })
    setReports((prev) =>
      prev.map((current) =>
        current.reportID === reportID ? report : current
      )
    )
    return report
  }, [])

  return {
    items,
    categories,
    reports,
    loading,
    reportsLoading,
    error,
    refresh,
    fetchReports,
    createItem,
    updateItem,
    deleteItem,
    releaseClaim,
    createCategory,
    resolveReport,
  }
}
