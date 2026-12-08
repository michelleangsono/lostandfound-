"use client";

import Link from "next/link";
import { LogOut, Mail, ShieldCheck, UserRound } from "lucide-react";
import { AuthUser } from "@/lib/types";

function getInitials(user: AuthUser): string {
  const source = user.fullName?.trim() || user.email;
  const parts = source.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 py-3.5 border-b border-zinc-800/80 last:border-b-0">
      <div className="w-9 h-9 rounded-lg bg-zinc-800/80 flex items-center justify-center text-zinc-400 shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider">
          {label}
        </p>
        <p className="text-sm text-zinc-100 truncate">{value}</p>
      </div>
    </div>
  );
}

export function ProfileView({
  user,
  onLogout,
}: {
  user: AuthUser | null;
  onLogout: () => void;
}) {
  return (
    <>
      <header className="bg-[#0f3d79] px-4 pt-12 pb-4 shrink-0">
        <h1 className="text-lg font-bold text-white">Profile</h1>
      </header>

      <main className="flex-1 overflow-y-auto bg-[#131315] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
        {!user ? (
          <div className="p-5">
            <div className="text-center py-12 px-4">
              <div className="w-12 h-12 rounded-full bg-zinc-800/80 flex items-center justify-center mx-auto mb-3 text-zinc-400">
                <UserRound size={22} />
              </div>
              <h3 className="text-zinc-200 font-semibold mb-1">
                You are not signed in
              </h3>
              <p className="text-zinc-500 text-sm mb-5">
                Sign in to view your profile and claims.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#0f3d79] text-white hover:bg-[#154fa1] transition-colors"
              >
                Go to sign in
              </Link>
            </div>
          </div>
        ) : (
          <div className="p-5 flex flex-col gap-4">
            <div className="bg-[#1c1c1e] border border-zinc-800 rounded-2xl p-5 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-[#0f3d79] text-white text-2xl font-bold flex items-center justify-center mb-3">
                {getInitials(user)}
              </div>
              <h2 className="text-white text-lg font-bold">
                {user.fullName || "Unnamed user"}
              </h2>
              <p className="text-zinc-500 text-sm mt-0.5">{user.email}</p>

              {user.role && (
                <span
                  className={`inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    user.role === "STAFF"
                      ? "bg-[#3b82f6]/15 text-[#60a5fa]"
                      : "bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  <ShieldCheck size={13} />
                  {user.role}
                </span>
              )}
            </div>

            <div className="bg-[#1c1c1e] border border-zinc-800 rounded-2xl px-5 py-1">
              <DetailRow
                icon={<Mail size={16} />}
                label="Email"
                value={user.email}
              />
              <DetailRow
                icon={<UserRound size={16} />}
                label="Full name"
                value={user.fullName || "Not set"}
              />
              <DetailRow
                icon={<ShieldCheck size={16} />}
                label="Role"
                value={user.role ?? "Not set"}
              />
            </div>

            {user.role === "STAFF" && (
              <Link
                href="/admin"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#0f3d79] text-white hover:bg-[#154fa1] transition-colors"
              >
                Open staff dashboard
              </Link>
            )}

            <button
              onClick={onLogout}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut size={16} />
              Log out
            </button>
          </div>
        )}
      </main>
    </>
  );
}
