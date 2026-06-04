"use client"
import { useGameState } from "@/hooks/useGameState"

export default function StatsSidebar() {
  const { stats, resetBalance } = useGameState()

  const net = stats.totalWon - stats.totalLost
  const totalGames = stats.slotsPlayed + stats.rouletteSpins
  const totalWins = stats.slotsWins + stats.rouletteWins
  const winRate = totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0

  return (
    <div className="bg-[#0d0d0d] border border-[#2a2a2a] rounded-2xl p-6 w-72 shrink-0">
      <h3 className="font-playfair text-xl text-amber-400 mb-4">Your Stats</h3>

      {/* Balance */}
      <div className="bg-black rounded-xl p-4 mb-4 border border-amber-900">
        <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Balance</p>
        <p className="font-mono text-3xl text-amber-400 font-bold">
          {stats.balance.toLocaleString()}
        </p>
        <p className="text-zinc-600 text-xs mt-1">chips</p>
      </div>

      {/* Net P&L */}
      <div className="bg-black rounded-xl p-4 mb-4 border border-zinc-800">
        <p className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Net P&L</p>
        <p className={`font-mono text-2xl font-bold ${net >= 0 ? "text-green-400" : "text-red-400"}`}>
          {net >= 0 ? "+" : ""}{net.toLocaleString()}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          { label: "Won",      value: stats.totalWon.toLocaleString(),    color: "text-green-400" },
          { label: "Lost",     value: stats.totalLost.toLocaleString(),   color: "text-red-400"   },
          { label: "Win Rate", value: `${winRate}%`,                      color: "text-amber-400" },
          { label: "Best Win", value: stats.biggestWin.toLocaleString(),  color: "text-yellow-400"},
          { label: "Slots",    value: `${stats.slotsWins}W/${stats.slotsPlayed}G`,       color: "text-zinc-300" },
          { label: "Roulette", value: `${stats.rouletteWins}W/${stats.rouletteSpins}G`, color: "text-zinc-300" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-zinc-900 rounded-lg p-3">
            <p className="text-zinc-500 text-xs mb-1">{label}</p>
            <p className={`font-mono text-sm font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Reset */}
      <button
        onClick={resetBalance}
        className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-400 text-sm transition"
      >
        Reset to 1000 chips
      </button>
    </div>
  )
}
