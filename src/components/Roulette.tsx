"use client"
import { useState, useCallback, useRef } from "react"
import { motion } from "framer-motion"
import { useGameState } from "@/hooks/useGameState"

const RED_NUMBERS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]

type BetType = "red" | "black" | "green" | "odd" | "even" | "low" | "high" | null

function getColor(n: number): string {
  if (n === 0) return "green"
  return RED_NUMBERS.includes(n) ? "red" : "black"
}

export default function Roulette() {
  const { stats, recordResult } = useGameState()
  const [bet, setBet] = useState(10)
  const [betType, setBetType] = useState<BetType>(null)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<number | null>(null)
  const [lastOutcome, setLastOutcome] = useState<{ type: string; amount: number } | null>(null)
  const [wheelRotation, setWheelRotation] = useState(0)
  const spinCount = useRef(0)

  const spin = useCallback(async () => {
    if (!betType || spinning || stats.balance < bet) return

    setSpinning(true)
    setLastOutcome(null)

    const winningNumber = Math.floor(Math.random() * 37)
    const color = getColor(winningNumber)

    spinCount.current += 1
    const baseRotation = spinCount.current * 1440
    const numberRotation = (winningNumber / 37) * 360
    setWheelRotation(baseRotation + numberRotation)

    await new Promise(r => setTimeout(r, 3500))

    let payout = 0
    let won = false

    if (betType === "red" && color === "red") { won = true; payout = bet * 2 }
    else if (betType === "black" && color === "black") { won = true; payout = bet * 2 }
    else if (betType === "green" && color === "green") { won = true; payout = bet * 14 }
    else if (betType === "odd" && winningNumber !== 0 && winningNumber % 2 !== 0) { won = true; payout = bet * 2 }
    else if (betType === "even" && winningNumber !== 0 && winningNumber % 2 === 0) { won = true; payout = bet * 2 }
    else if (betType === "low" && winningNumber >= 1 && winningNumber <= 18) { won = true; payout = bet * 2 }
    else if (betType === "high" && winningNumber >= 19 && winningNumber <= 36) { won = true; payout = bet * 2 }

    setResult(winningNumber)
    setLastOutcome({ type: won ? "win" : "loss", amount: payout || bet })

    await recordResult({
      game: "Roulette",
      result: won ? "win" : "loss",
      bet,
      payout,
      balance: stats.balance,
      details: `Ball landed on ${winningNumber} (${color}) — Bet: ${betType}`,
    })

    setSpinning(false)
  }, [betType, spinning, stats.balance, bet, recordResult])

  const BET_OPTIONS: { label: string; value: BetType; color: string }[] = [
    { label: "🔴 Red",     value: "red",   color: "bg-red-700 hover:bg-red-600"     },
    { label: "⚫ Black",   value: "black", color: "bg-zinc-800 hover:bg-zinc-700"   },
    { label: "🟢 Green (0)", value: "green", color: "bg-green-800 hover:bg-green-700" },
    { label: "ODD",        value: "odd",   color: "bg-zinc-700 hover:bg-zinc-600"   },
    { label: "EVEN",       value: "even",  color: "bg-zinc-700 hover:bg-zinc-600"   },
    { label: "1–18",       value: "low",   color: "bg-zinc-700 hover:bg-zinc-600"   },
    { label: "19–36",      value: "high",  color: "bg-zinc-700 hover:bg-zinc-600"   },
  ]

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative bg-gradient-to-b from-[#001a00] to-[#000d00] border-2 border-green-700 rounded-2xl p-8 shadow-[0_0_60px_rgba(34,197,94,0.15)] w-full max-w-md">

        <h2 className="font-playfair text-3xl text-green-400 text-center tracking-widest mb-6">
          ROULETTE
        </h2>

        {/* Wheel */}
        <div className="flex justify-center mb-6">
          <div className="relative w-40 h-40">
            <motion.div
              className="w-full h-full rounded-full border-4 border-green-600"
              style={{
                background: "conic-gradient(from 0deg, #1a0000, #000000, #001a00, #000000, #1a0000, #000000, #001a00, #000000)",
              }}
              animate={{ rotate: wheelRotation }}
              transition={{ duration: 3.5, ease: [0.2, 0.8, 0.4, 1] }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-black font-mono text-sm font-bold">
                {result !== null ? result : "?"}
              </div>
            </div>
          </div>
        </div>

        {/* Result display */}
        {result !== null && !spinning && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`text-center py-2 rounded-lg mb-4 font-bold text-lg ${
              getColor(result) === "red"
                ? "bg-red-900 text-red-300"
                : getColor(result) === "black"
                ? "bg-zinc-900 text-zinc-300"
                : "bg-green-900 text-green-300"
            }`}
          >
            {result} — {getColor(result).toUpperCase()}
            {lastOutcome && (
              <span className={`ml-3 ${lastOutcome.type === "win" ? "text-green-400" : "text-red-400"}`}>
                {lastOutcome.type === "win" ? `+${lastOutcome.amount}` : `-${lastOutcome.amount}`} chips
              </span>
            )}
          </motion.div>
        )}

        {/* Bet Type Selection */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {BET_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setBetType(opt.value)}
              className={`py-2 px-1 rounded-lg text-white text-sm font-bold transition border-2 ${opt.color} ${
                betType === opt.value ? "border-amber-400" : "border-transparent"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Bet Amount */}
        <div className="flex items-center gap-3 justify-center mb-4">
          <button
            onClick={() => setBet(b => Math.max(5, b - 5))}
            className="w-8 h-8 bg-green-900 hover:bg-green-800 rounded text-white font-bold"
          >−</button>
          <div className="bg-black border border-green-700 rounded px-4 py-2 font-mono text-green-400 min-w-[80px] text-center">
            {bet} chips
          </div>
          <button
            onClick={() => setBet(b => Math.min(stats.balance, b + 5))}
            className="w-8 h-8 bg-green-900 hover:bg-green-800 rounded text-white font-bold"
          >+</button>
        </div>

        {/* Spin Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={spin}
          disabled={!betType || spinning || stats.balance < bet}
          className="w-full py-4 bg-gradient-to-r from-green-700 to-emerald-600 hover:from-green-600 hover:to-emerald-500 disabled:opacity-40 rounded-xl font-playfair text-white text-xl font-bold tracking-wider shadow-lg transition"
        >
          {spinning ? "SPINNING..." : betType ? `SPIN — Bet ${bet} on ${betType.toUpperCase()}` : "SELECT A BET"}
        </motion.button>

        <div className="mt-4 text-xs text-green-800 text-center space-y-1">
          <p className="text-green-700 font-semibold">Red / Black / Odd / Even / 1–18 / 19–36 → 2x</p>
          <p className="text-green-700 font-semibold">Green (0) → 14x</p>
        </div>
      </div>
    </div>
  )
}
