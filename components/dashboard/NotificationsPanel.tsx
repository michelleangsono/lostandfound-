"use client"

import { Bell, BellOff, CheckCheck, ChevronRight, X } from "lucide-react"
import { AppNotification } from "@/lib/types"
import { formatDateTime } from "@/lib/format"

export function NotificationsPanel({
  notifications,
  loading,
  onClose,
  onSelect,
  onMarkAllRead,
}: {
  notifications: AppNotification[]
  loading: boolean
  onClose: () => void
  onSelect: (notification: AppNotification) => void
  onMarkAllRead: () => void
}) {
  const unread = notifications.filter((notification) => !notification.isRead)

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
        className="w-full md:max-w-md h-[85dvh] md:h-auto md:max-h-[85vh] flex flex-col min-h-0 overflow-hidden bg-[#131315] border-t md:border border-zinc-800 rounded-t-2xl md:rounded-2xl shadow-2xl pb-[env(safe-area-inset-bottom)]"
      >
        <header className="bg-[#0f3d79] px-4 pt-3 md:pt-5 pb-4 shrink-0">
          <div className="md:hidden mx-auto mb-3 h-1 w-10 rounded-full bg-white/30" />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Bell size={20} className="text-white shrink-0" />
              <h1 className="text-lg font-bold text-white truncate">
                Notifications
              </h1>
              {unread.length > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-orange-400 text-[11px] font-bold text-black flex items-center justify-center shrink-0">
                  {unread.length}
                </span>
              )}
            </div>

            <div className="ml-auto flex items-center gap-1 shrink-0">
              {unread.length > 0 && (
                <button
                  onClick={onMarkAllRead}
                  aria-label="Mark all notifications as read"
                  title="Mark all read"
                  className="inline-flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-[11px] font-semibold text-white/90 hover:bg-white/10 transition-colors"
                >
                  <CheckCheck size={16} />
                  <span className="hidden sm:inline">Mark all read</span>
                </button>
              )}
              <button
                onClick={onClose}
                aria-label="Close notifications"
                className="p-1.5 rounded-full text-white hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-700">
          {loading && notifications.length === 0 ? (
            <div className="min-h-full flex flex-col items-center justify-center text-center px-6 py-10 text-zinc-500">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="min-h-full flex flex-col items-center justify-center text-center px-6 py-10">
              <div className="w-12 h-12 rounded-full bg-zinc-800/80 flex items-center justify-center mb-3 text-zinc-400">
                <BellOff size={22} />
              </div>
              <h3 className="text-zinc-200 font-semibold mb-1">
                You&apos;re all caught up
              </h3>
              <p className="text-zinc-500 text-sm">
                New lost &amp; found items will show up here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-800/70">
              {notifications.map((notification) => {
                const isUnread = !notification.isRead
                return (
                  <li key={notification.id}>
                    <button
                      onClick={() => onSelect(notification)}
                      className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors hover:bg-zinc-900/60 ${
                        isUnread ? "bg-[#1c1c1e]" : "bg-transparent"
                      }`}
                    >
                      <span
                        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                          isUnread ? "bg-[#3b82f6]" : "bg-zinc-700"
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm leading-snug line-clamp-2 break-words ${
                            isUnread
                              ? "text-zinc-100 font-medium"
                              : "text-zinc-400"
                          }`}
                        >
                          {notification.detail || "Notification"}
                        </span>
                        <span className="block text-[11px] text-zinc-500 mt-1 shrink-0">
                          {formatDateTime(notification.createdAt)}
                        </span>
                      </span>
                      {notification.link && (
                        <ChevronRight
                          size={16}
                          className="text-zinc-600 mt-1 shrink-0"
                        />
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
