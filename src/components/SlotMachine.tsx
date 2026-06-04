"use client"
import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useGameState } from "@/hooks/useGameState"

const SYMBOLS = [
  { id: "seven",   emoji: "7️⃣",  weight: 1,  payout: 50 },
  { id: "diamond", emoji: "💎",  weight: 2,  payout: 20 },
  { id: "crown",   emoji: "👑",  weight: 3,  payout: 15 },
  { id: "cherry",  emoji: "🍒",  weight: 5,  payout: 8  },
  { id: "lemon",   emoji: "🍋",  weight: 6,  payout: 5  },
  { id: "bell",    emoji: "🔔",  weight: 6,  payout: 4  },
  { id: "grape",   emoji: "🍇",  weight: 7,  payout: 3  },
  { id: "bar",     emoji: "🎰",  weight: 4,  payout: 10 },
]

function getWeightedSymbol() {
  const totalWeight = SYMBOLS.reduce((sum, s) => sum + s.weight, 0)
  let rand = Math.random() * totalWeight
  for (const symbol of SYMBOLS) {
    rand -= symbol.weight
    if (rand <= 0) return symbol
  }
  return SYMBOLS[SYMBOLS.length - 1]
}

export default function SlotMachine() {
  const { stats, recordResult } = useGameState()
  const [reels, setReels] = useState([SYMBOLS[4], SYMBOLS[6], SYMBOLS[5]])
  const [spinning, setSpinning] = useState(false)
  const [bet, setBet] = useState(10)
  const [lastResult, setLastResult] = useState<{ type: string; amount: number } | null>(null)
  const [spinningReels, setSpinningReels] = useState([false, false, false])

  const spin = useCallback(async () => {
    if (spinning || stats.balance < bet) return

    setSpinning(true)
    setLastResult(null)
    setSpinningReels([true, true, true])

    const newReels = [getWeightedSymbol(), getWeightedSymbol(), getWeightedSymbol()]

    await new Promise(r => setTimeout(r, 600))
    setReels(prev => [newReels[0], prev[1], prev[2]])
    setSpinningReels([false, true, true])

    await new Promise(r => setTimeout(r, 400))
    setReels(prev => [prev[0], newReels[1], prev[2]])
    setSpinningReels([false, false, true])

    await new Promise(r => setTimeout(r, 400))
    setReels(newReels)
    setSpinningReels([false, false, false])

    const allMatch = newReels[0].id === newReels[1].id && newReels[1].id === newReels[2].id
    const twoMatch =
      newReels[0].id === newReels[1].id ||
      newReels[1].id === newReels[2].id ||
      newReels[0].id === newReels[2].id

    let payout = 0
    let result: "win" | "loss" | "jackpot" = "loss"
    let details = `Reels: ${newReels.map(r => r.emoji).join(" ")}`

    if (allMatch) {
      payout = bet * newReels[0].payout
      result = newReels[0].id === "seven" ? "jackpot" : "win"
      details += ` — 3x ${newReels[0].emoji} match! ${newReels[0].payout}x multiplier`
    } else if (twoMatch) {
      payout = bet * 2
      result = "win"
      details += ` — 2x match! 2x payout`
    }

    setLastResult({ type: result, amount: payout || bet })

    await recordResult({
      game: "Slots",
      result,
      bet,
      payout,
      balance: stats.balance,
      details,
    })

    setSpinning(false)
  }, [spinning, stats.balance, bet, recordResult])

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative bg-gradient-to-b from-[#1a0a00] to-[#0d0500] border-2 border-amber-600 rounded-2xl p-8 shadow-[0_0_60px_rgba(251,191,36,0.2)]">

        <div className="text-center mb-6">
          <h2 className="font-playfair text-3xl text-amber-400 tracking-widest">
            LUCKY REELS
          </h2>
          <div className="h-px bg-amber-600 mt-2 opacity-50" />
        </div>

        {/* Reels */}
        <div className="flex gap-3 bg-black rounded-xl p-4 border border-amber-900">
          {reels.map((symbol, i) => (
            <div
              key={i}
              className="w-24 h-24 bg-[#0a0a0a] rounded-lg border border-amber-800 flex items-center justify-center overflow-hidden"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={spinningReels[i] ? `spin-${i}-${Date.now()}` : symbol.id}
                  initial={{ y: spinningReels[i] ? -80 : 0, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 80, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="text-5xl select-none"
                >
                  {spinningReels[i]
                    ? SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)].emoji
                    : symbol.emoji}
                </motion.div>
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Win/Loss Banner */}
        <AnimatePresence>
          {lastResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className={`mt-4 text-center py-2 rounded-lg font-bold text-lg ${
                lastResult.type === "jackpot"
                  ? "bg-yellow-500 text-black"
                  : lastResult.type === "win"
                  ? "bg-green-800 text-green-300"
                  : "bg-red-900 text-red-300"
              }`}
            >
              {lastResult.type === "jackpot"
                ? `🏆 JACKPOT! +${lastResult.amount} chips`
                : lastResult.type === "win"
                ? `✅ WIN! +${lastResult.amount} chips`
                : `❌ LOSE — -${lastResult.amount} chips`}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bet Controls */}
        <div className="mt-6 flex items-center gap-3 justify-center">
          <button
            onClick={() => setBet(b => Math.max(5, b - 5))}
            className="w-8 h-8 bg-amber-800 hover:bg-amber-700 rounded text-white font-bold"
          >−</button>
          <div className="bg-black border border-amber-700 rounded px-4 py-2 font-mono text-amber-400 min-w-[80px] text-center">
            {bet} chips
          </div>
          <button
            onClick={() => setBet(b => Math.min(stats.balance, b + 5))}
            className="w-8 h-8 bg-amber-800 hover:bg-amber-700 rounded text-white font-bold"
          >+</button>
        </div>

        {/* Spin Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={spin}
          disabled={spinning || stats.balance < bet}
          className="mt-4 w-full py-4 bg-gradient-to-r from-amber-600 to-yellow-500 hover:from-amber-500 hover:to-yellow-400 disabled:opacity-40 rounded-xl font-playfair text-black text-xl font-bold tracking-wider shadow-lg transition"
        >
          {spinning ? "SPINNING..." : "SPIN"}
        </motion.button>

        {/* Paytable */}
        <div className="mt-6 text-xs text-amber-700 space-y-1">
          <p className="text-amber-600 font-semibold mb-2 text-center">— PAYTABLE —</p>
          {[...SYMBOLS].sort((a, b) => b.payout - a.payout).map(s => (
            <div key={s.id} className="flex justify-between px-2">
              <span>{s.emoji} {s.emoji} {s.emoji}</span>
              <span className="font-mono text-amber-500">{s.payout}x</span>
            </div>
          ))}
          <div className="flex justify-between px-2 pt-1 border-t border-amber-900">
            <span>Any 2 Match</span>
            <span className="font-mono text-amber-500">2x</span>
          </div>
        </div>
      </div>
    </div>
  )
}
