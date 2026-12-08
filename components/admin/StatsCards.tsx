import { PackageOpen, CheckCircle2, Clock3, Flag } from "lucide-react"

export function StatsCards({
  total,
  available,
  claimed,
  pendingReports,
}: {
  total: number
  available: number
  claimed: number
  pendingReports: number
}) {
  const cards = [
    {
      label: "Total items",
      value: total,
      icon: PackageOpen,
      tone: "text-blue-300 bg-blue-500/10",
    },
    {
      label: "Available",
      value: available,
      icon: Clock3,
      tone: "text-emerald-300 bg-emerald-500/10",
    },
    {
      label: "Claimed",
      value: claimed,
      icon: CheckCircle2,
      tone: "text-amber-300 bg-amber-500/10",
    },
    {
      label: "Pending reports",
      value: pendingReports,
      icon: Flag,
      tone: "text-rose-300 bg-rose-500/10",
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className="bg-[#1c1c1e] border border-zinc-800 rounded-2xl p-4 flex items-center gap-3"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.tone}`}
            >
              <Icon size={20} />
            </div>
            <div>
              <p className="text-zinc-400 text-xs font-medium">{card.label}</p>
              <p className="text-white text-xl font-bold leading-tight">
                {card.value}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
