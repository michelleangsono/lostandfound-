"use client"

import Link from "next/link"
import { ArrowLeft, LogOut } from "lucide-react"
import { AuthUser } from "@/lib/types"

export function AdminHeader({
  staff,
  onSignOut,
}: {
  staff: AuthUser
  onSignOut: () => void
}) {
  return (
    <header className="bg-[#0f3d79] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-blue-100/80 text-xs uppercase tracking-[0.18em] font-semibold">
            Lost &amp; Found
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5">
            Staff dashboard
          </h1>
          <p className="text-blue-100/90 text-sm mt-1">
            Signed in as {staff.fullName || staff.email}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium bg-white/10 hover:bg-white/20 transition-colors"
          >
            <ArrowLeft size={16} />
            Student view
          </Link>
          <button
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border border-white/25 hover:bg-white/10 transition-colors"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </div>
    </header>
  )
}
