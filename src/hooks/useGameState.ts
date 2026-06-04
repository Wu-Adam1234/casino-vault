"use client"
import { useState, useEffect, useCallback } from "react"

export interface GameStats {
  balance: number
  totalWon: number
  totalLost: number
  slotsPlayed: number
  slotsWins: number
  rouletteSpins: number
  rouletteWins: number
  biggestWin: number
}

export interface SessionEvent {
  game: "Slots" | "Roulette"
  result: "win" | "loss" | "jackpot"
  bet: number
  payout: number
  balance: number
  details?: string
}

const DEFAULT_STATS: GameStats = {
  balance: 1000,
  totalWon: 0,
  totalLost: 0,
  slotsPlayed: 0,
  slotsWins: 0,
  rouletteSpins: 0,
  rouletteWins: 0,
  biggestWin: 0,
}

export function useGameState() {
  const [stats, setStats] = useState<GameStats>(DEFAULT_STATS)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("casino-stats")
    if (saved) {
      try {
        setStats(JSON.parse(saved))
      } catch {}
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    localStorage.setItem("casino-stats", JSON.stringify(stats))
  }, [stats, isLoaded])

  const recordResult = useCallback((event: SessionEvent) => {
    setStats(prev => {
      const newStats = { ...prev }

      if (event.result === "win" || event.result === "jackpot") {
        newStats.balance = prev.balance - event.bet + event.payout
        newStats.totalWon += event.payout
        newStats.biggestWin = Math.max(prev.biggestWin, event.payout)
        if (event.game === "Slots") newStats.slotsWins++
        else newStats.rouletteWins++
      } else {
        newStats.balance = prev.balance - event.bet
        newStats.totalLost += event.bet
      }

      if (event.game === "Slots") newStats.slotsPlayed++
      else newStats.rouletteSpins++

      return newStats
    })
  }, [])

  const resetBalance = useCallback(() => {
    const newStats = { ...DEFAULT_STATS }
    setStats(newStats)
    localStorage.setItem("casino-stats", JSON.stringify(newStats))
  }, [])

  return { stats, recordResult, resetBalance, isLoaded }
}
