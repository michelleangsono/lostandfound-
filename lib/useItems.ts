"use client"

import { useCallback, useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { AppNotification, ItemWithDetail, Report } from "@/lib/types"

export { clearCurrentUser, getCurrentUser, getCurrentUserId } from "@/lib/auth"

export interface ReportInput {
  itemID: number
  reportType: string
  description: string
}

async function readJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new Error(data.error ?? "Request failed")
  return data as unknown as T
}

export function useItems() {
  const [items, setItems] = useState<ItemWithDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [userItems, setUserItems] = useState<ItemWithDetail[]>([])
  const [userItemsLoading, setUserItemsLoading] = useState(false)

  const [myReports, setMyReports] = useState<Report[]>([])
  const [myReportsLoading, setMyReportsLoading] = useState(false)

  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [notificationsLoading, setNotificationsLoading] = useState(false)

  const fetchItems = useCallback(
    async (claimedBy?: number): Promise<ItemWithDetail[]> => {
      const url = claimedBy
        ? `/api/items?claimedBy=${claimedBy}`
        : "/api/items"
      const res = await fetch(url)
      return readJson<ItemWithDetail[]>(res)
    },
    []
  )

  const refresh = useCallback(async (): Promise<ItemWithDetail[]> => {
    const next = await fetchItems()
    setItems(next)
    return next
  }, [fetchItems])

  useEffect(() => {
    let cancelled = false

    fetchItems()
      .then((data) => {
        if (!cancelled) setItems(data)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to fetch items")
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [fetchItems])

  const fetchUserItems = useCallback(
    async (userID: number) => {
      setUserItemsLoading(true)
      try {
        setUserItems(await fetchItems(userID))
      } catch {
        setUserItems([])
      } finally {
        setUserItemsLoading(false)
      }
    },
    [fetchItems]
  )

  const fetchMyReports = useCallback(async (userID: number) => {
    setMyReportsLoading(true)
    try {
      const res = await fetch(`/api/reports?userID=${userID}`)
      setMyReports(await readJson<Report[]>(res))
    } catch {
      setMyReports([])
    } finally {
      setMyReportsLoading(false)
    }
  }, [])

  const fetchNotifications = useCallback(async (userID: number) => {
    setNotificationsLoading(true)
    try {
      const res = await fetch(`/api/notifications?userID=${userID}`)
      setNotifications(await readJson<AppNotification[]>(res))
    } catch {
      setNotifications([])
    } finally {
      setNotificationsLoading(false)
    }
  }, [])

  const markNotificationRead = useCallback(
    async (userID: number, notificationID: number) => {
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === notificationID
            ? { ...notification, isRead: true }
            : notification
        )
      )

      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userID, notificationID }),
      })
      await readJson<unknown>(res)
    },
    []
  )

  const markAllNotificationsRead = useCallback(async (userID: number) => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, isRead: true }))
    )

    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userID }),
    })
    await readJson<unknown>(res)
  }, [])

  const toggleClaim = useCallback(
    async (itemID: number): Promise<ItemWithDetail | null> => {
      const user = getCurrentUser()
      if (!user) throw new Error("Please sign in again")

      const existing = items.find((item) => item.itemID === itemID)
      const ownClaim =
        existing?.claims.some((claim) => claim.userID === user.userID) ??
        false

      const res = await fetch("/api/claims", {
        method: ownClaim ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemID, userID: user.userID }),
      })
      await readJson<unknown>(res)

      const next = await refresh()
      await fetchUserItems(user.userID)

      return next.find((item) => item.itemID === itemID) ?? null
    },
    [items, refresh, fetchUserItems]
  )

  const submitReport = useCallback(async (input: ReportInput) => {
    const user = getCurrentUser()
    if (!user) throw new Error("Please sign in again")

    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, userID: user.userID }),
    })
    await readJson<unknown>(res)
    return true
  }, [])

  return {
    items,
    loading,
    error,
    userItems,
    userItemsLoading,
    fetchUserItems,
    myReports,
    myReportsLoading,
    fetchMyReports,
    notifications,
    notificationsLoading,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    toggleClaim,
    submitReport,
    refresh,
  }
}
